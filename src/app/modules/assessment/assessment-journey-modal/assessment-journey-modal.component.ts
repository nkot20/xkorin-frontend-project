import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ImprintService } from 'app/core/imprint/imprint.service';
import { QuizService } from 'app/core/quiz/quiz.service';
import { filter, map, combineLatest, switchMap } from 'rxjs';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Imprint } from 'app/core/quiz/quiz.types';
import { ProgramService } from 'app/core/program/program.service';
import { ExamService } from 'app/core/exam/exam.service';
import { Exam } from 'app/core/exam/exam.types';
import { MatCardModule } from '@angular/material/card';
import { ActivatedRoute, Router } from '@angular/router';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UserService } from 'app/core/user/user.service';
import { User } from 'app/core/user/user.types';
import { Subject, takeUntil } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'app-assessment-journey-modal',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatDialogModule,
    MatButtonModule,
    MatCardModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './assessment-journey-modal.component.html',
  styleUrls: ['./assessment-journey-modal.component.scss'],
})
export class AssessmentJourneyModalComponent implements OnInit, OnDestroy {
  isLoading: boolean = true;
  imprintsSorted: Imprint[] = [];
  activeImprint: Imprint | null = null;
  nextImprint: Imprint | null = null;
  currentImprintIndex: number = 0;
  showCertificateInfo = true;
  scoreImprint: number | null = null;
  categoryImprint: string;
  scoreIndex: number = 0;
  categoryIndex: string;
  examId: string;
  imprintScores: Map<string, number> = new Map(); // New map to store scores for all completed imprints
  imprintCategories: Map<string, string> = new Map(); // New map to store categories for all completed imprints
  user: User | null = null;
  isGeneratingCertificate: boolean = false;
  // States for imprint certificate download
  downloadingImprintCertificates: Map<string, boolean> = new Map(); // Map to track download state for each imprint
  private _unsubscribeAll: Subject<void> = new Subject<void>();

  // properties to track assessment context
  programId: string | null = null;
  projectId: string | null = null;

  constructor(
    private readonly imprintService: ImprintService,
    private readonly quizService: QuizService,
    private readonly dialogRef: MatDialogRef<AssessmentJourneyModalComponent>,
    private readonly programService: ProgramService,
    private readonly examService: ExamService,
    private readonly cd: ChangeDetectorRef,
    private readonly router: Router,
    private route: ActivatedRoute,
    private readonly _errorHandlingService: ErrorHandlingService,
    private readonly _snackBar: MatSnackBar,
    private readonly _userService: UserService,
    private readonly _translocoService: TranslocoService
  ) {}

  ngOnInit(): void {
    this.isLoading = true;
    // Subscribe to current user
    this._userService.user$.pipe(takeUntil(this._unsubscribeAll)).subscribe((user) => {
      this.user = user;
      this.cd.detectChanges();
    });
    // Retrieve the examId from localStorage
    const storedExam = localStorage.getItem('currentExam');
    if (storedExam) {
      const examData = JSON.parse(storedExam);
      this.examId = examData._id;
    }

    // Get context from QuizService instead of localStorage
    const context = this.quizService.getEvaluationContext();
    this.programId = context.programId;
    this.projectId = context.projectId; // Will be set if needed from exam data

    console.log('Journey Modal - Context retrieved:', context);

    // Combine the quiz and imprint loading to ensure both are available
    combineLatest([
      this.quizService.quiz$,
      this.imprintService.getImprints().pipe(
        map((imprints) => {
          // Make sure the each imprint have default status propriety
          return imprints
            .map((imprint) => ({
              ...imprint,
              status: imprint.status || 'not-started',
            }))
            .sort((a, b) => a.number - b.number);
        })
      ),
    ]).subscribe(([quiz, sortedImprints]) => {
      this.imprintsSorted = sortedImprints;
      if (quiz?.currentImprint) {
        // If it's the first imprint and the quiz hasn't started yet (progress = 0),
        // we don't consider this imprint as active.
        if (quiz.currentImprint.number === 1 && quiz.currentImprint.progress === 0) {
          this.activeImprint = null;
          this.nextImprint = this.imprintsSorted[0];
        } else {
          this.activeImprint = quiz.currentImprint;
          this.updateImprintStates(quiz.currentImprint);
        }
      } else {
        // If no currentImprint is defined, the quiz hasn't started: we start with the first imprint.
        this.activeImprint = null;
        this.nextImprint = this.imprintsSorted[0];
      }
      this.isLoading = false;

      // Force detection of update
      this.cd.detectChanges();
    });
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next();
    this._unsubscribeAll.complete();
  }

  /**
   * fetch Imprint score - Handles both Standard and Program contexts
   */
  fetchImprintScore(imprintId: string, examId: string, forceFetch: boolean = false) {
    if (!imprintId || !examId) {
      return;
    }

    // Don't fetch if we already have the score for this imprint (unless forced)
    if (!forceFetch && this.imprintScores.has(imprintId)) {
      return;
    }

    // Get context from QuizService
    const context = this.quizService.getEvaluationContext();
    const isInProgramContext = context.context === 'program' && context.programId;

    console.log('Fetching imprint score with context:', {
      isInProgramContext,
      programId: context.programId,
    });

    // Determine which service method to call based on context
    let request$: any;

    if (this.programId && this.projectId) {
      // Program Context
      request$ = this.imprintService.getImprintProgramScore(examId, imprintId, this.programId);
    } else {
      // Standard Context
      request$ = this.imprintService.getImprintScore(imprintId, examId);
    }

    request$.subscribe(
      (response) => {
        // Handle different response formats - ensure we get a number
        let score = null;
        if (response !== null && response !== undefined) {
          // Note: Verify if the program endpoint returns data.imprintValue or just response.imprintValue
          // Assuming structure is similar to standard: data.imprintValue
          score = response.data?.imprintValue ?? response.imprintValue;

          if (this.activeImprint && this.activeImprint._id === imprintId) {
            this.scoreImprint = score;
            this.categoryImprint = response.data?.category ?? response.category;
          }
        }

        // Only store if we have a valid number (including 0)
        if (score !== undefined && score !== null) {
          this.imprintScores.set(imprintId, score);

          const category = response.data?.category ?? response.category;
          if (category) {
            this.imprintCategories.set(imprintId, category);
          }

          this.cd.detectChanges();
        }
      },
      (error) => {
        // Error handling logic remains the same
        if (this.activeImprint && this.activeImprint._id === imprintId) {
          this.scoreImprint = null;
        }
        const processedError = this._errorHandlingService.processError(error);
        // Optional: Suppress snackbar for background fetches if needed, otherwise keep it
        this._snackBar.open(processedError.message, 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
        this.cd.detectChanges();
      }
    );
  }

  /**
   * fetch Index score - Handles both Standard and Program contexts
   */
  fetchIndexScore(examId: string) {
    if (!examId) {
      return;
    }

    // Get context from QuizService
    const context = this.quizService.getEvaluationContext();
    const isInProgramContext = context.context === 'program' && context.programId;

    console.log('Fetching index score with context:', {
      isInProgramContext,
      programId: context.programId,
    });

    // Determine which service method to call based on context
    let request$: any;

    if (isInProgramContext && this.projectId && context.programId) {
      // Program Context
      console.log('Using program route for index score');
      request$ = this.imprintService.getProgramIndexScore(
        examId,
        this.projectId,
        context.programId
      );
    } else {
      // Standard Context
      console.log('Using standard route for index score');
      request$ = this.imprintService.getExamScore(examId);
    }

    request$.subscribe(
      (data) => {
        const indexValue = data?.data?.globalIndex ?? data?.globalIndex;
        const categoryValue = data?.data?.category ?? data?.category;

        if (typeof indexValue === 'number') {
          this.scoreIndex = indexValue;
          this.categoryIndex = categoryValue;
          this.cd.detectChanges();
        } else {
          this.scoreIndex = 0;
          this.cd.detectChanges();
        }
      },
      (error) => {
        this.scoreIndex = 0;
        const processedError = this._errorHandlingService.processError(error);
        this._snackBar.open(processedError.message, 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
        this.cd.detectChanges();
      }
    );
  }

  /**
   * Updates the statuses of the imprints based on the active imprint
   */
  private updateImprintStates(activeImprint: Imprint): void {
    if (!this.imprintsSorted.length) return;

    // Find the index of the active imprint in the sorted array
    this.currentImprintIndex = this.imprintsSorted.findIndex(
      (imp) => imp._id === activeImprint._id
    );

    // Mark all previous imprints as completed
    for (let i = 0; i < this.currentImprintIndex; i++) {
      this.imprintsSorted[i].status = 'completed';
      this.imprintsSorted[i].progress = 100;

      // Only fetch scores for completed imprints that don't already have scores
      if (this.examId && !this.imprintScores.has(this.imprintsSorted[i]._id)) {
        this.fetchImprintScore(this.imprintsSorted[i]._id, this.examId);
      }
    }

    // Update the status of the active imprint
    this.activeImprint = activeImprint;

    // Fetch the score for the active imprint if it's completed and doesn't already have a score
    if (this.examId) {
      if (activeImprint.progress === 100 && !this.imprintScores.has(activeImprint._id)) {
        this.fetchImprintScore(activeImprint._id, this.examId);
      }
    }

    // Update active imprint status based on progress
    if (activeImprint.progress === 100) {
      this.activeImprint.status = 'completed';

      // Important: update this imprint in the sorted array too
      const activeIndex = this.imprintsSorted.findIndex(
        (imp) => imp._id === this.activeImprint._id
      );
      if (activeIndex !== -1) {
        this.imprintsSorted[activeIndex].status = 'completed';
        this.imprintsSorted[activeIndex].progress = 100;
      }

      // If there's a next imprint, set it as the next one
      if (this.currentImprintIndex < this.imprintsSorted.length - 1) {
        this.nextImprint = this.imprintsSorted[this.currentImprintIndex + 1];
        this.nextImprint.status = 'not-started';
        this.nextImprint.progress = 0;
      } else {
        this.nextImprint = null;
      }
    } else {
      this.activeImprint.status = 'in-progress';

      // Update in sorted array too
      const activeIndex = this.imprintsSorted.findIndex(
        (imp) => imp._id === this.activeImprint._id
      );
      if (activeIndex !== -1) {
        this.imprintsSorted[activeIndex].status = 'in-progress';
        this.imprintsSorted[activeIndex].progress = activeImprint.progress;
      }

      this.nextImprint = null;
    }

    // Reset the status of all following imprints
    for (let i = this.currentImprintIndex + 1; i < this.imprintsSorted.length; i++) {
      this.imprintsSorted[i].status = 'not-started';
      this.imprintsSorted[i].progress = 0;
    }

    // Only fetch the global index score when all imprints are completed
    // This ensures the user has finished the quiz for all imprints
    if (
      this.examId &&
      this.imprintsSorted.length > 0 &&
      this.imprintsSorted.every((imp) => imp.status === 'completed')
    ) {
      this.fetchIndexScore(this.examId);
    }

    // Force change detection
    this.cd.detectChanges();
  }

  /**
   * Navigates to the assessment list page
   */
  navigateToProjectList() {
    this.router.navigate(['/project/list']);
    this.close();
  }

  /**
   * Closes the current dialog or window
   */
  close(): void {
    this.dialogRef.close();
  }

  /**
   * close modal
   */

  /**
   * Starts the imprint process and closes the current dialog
   */
  startImprint(): void {
    this.close();
  }

  /**
   * Request the exam index certificate and open it in a new tab
   */
  printCertificate(): void {
    if (!this.examId) {
      this._snackBar.open('Exam not found. Please try again later.', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
      });
      return;
    }

    this.isGeneratingCertificate = true;

    this.imprintService.getExamIndexCertificate(this.examId).subscribe(
      (res) => {
        this.isGeneratingCertificate = false;
        if (res && res.certificatePath) {
          window.open(res.certificatePath, '_blank');
        } else {
          this._snackBar.open('Unable to retrieve certificate.', 'Close', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
        }
      },
      (error) => {
        this.isGeneratingCertificate = false;
        const processedError = this._errorHandlingService.processError(error);
        this._snackBar.open(processedError.message, 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
      }
    );
  }

  /**
   * Checks if the given imprint is the next one to complete after the active imprint
   * @param imprint The imprint to check
   * @param activeImprint The current active imprint
   * @returns True if the imprint is the next one to complete, false otherwise
   */
  isNextImprint(imprint: Imprint, activeImprint: Imprint | null): boolean {
    if (!activeImprint || !this.imprintsSorted.length) return false;
    const currentIndex = this.imprintsSorted.findIndex((imp) => imp._id === activeImprint._id);
    if (currentIndex === -1 || currentIndex >= this.imprintsSorted.length - 1) return false;
    return this.imprintsSorted[currentIndex + 1]._id === imprint._id;
  }

  /**
   * Returns a description for a given imprint based on its status and position
   * @param imprint The imprint for which the description is returned
   * @returns The description of the imprint
   */
  getImprintDescription(imprint: Imprint): string {
    if (!this.activeImprint && imprint.number === 1) {
      return 'Start your journey here.';
    }
    if (imprint.status === 'completed') {
      return 'Well done! This step is completed.';
    }
    if (imprint === this.activeImprint) {
      return "You're currently working on this step.";
    }
    if (imprint === this.nextImprint) {
      return 'Up next! Get ready for the next step.';
    }
    return 'This step is locked until you complete the previous ones.';
  }

  /**
   * Returns the text for the button based on the current state of the imprints
   * @returns The button text indicating the next step or the start of the quiz
   */
  getButtonText(): string {
    if (!this.activeImprint) {
      // Case where the quiz has not started yet: we begin with the first imprint
      return `Begin with ${this.imprintsSorted[0]?.name}`;
    } else if (this.nextImprint) {
      return `Continue with ${this.nextImprint.name}`;
    } else {
      // If no next imprint is defined, we continue with the active imprint
      return `Continue with ${this.activeImprint.name}`;
    }
  }

  /**
   * Returns the class names for the imprint status indicator based on its current status
   * @param imprint The imprint for which the class names are returned
   * @returns The class names for the imprint status
   */
  getImprintStatusClass(imprint: Imprint): string {
    const baseClasses =
      'w-8 h-8 rounded-full flex items-center justify-center text-white z-10 transition-all duration-300';

    if (imprint.status === 'completed') {
      return `${baseClasses} bg-green-500`;
    }

    // if it is a first imprint or active imprint
    if (this.activeImprint && imprint._id === this.activeImprint._id) {
      return `${baseClasses} bg-blue-500 ring-4 ring-blue-200`;
    }
    // if (this.nextImprint && imprint._id === this.nextImprint._id) {
    //     return `${baseClasses} bg-yellow-500 ring-4 ring-yellow-200`;
    // }

    // find fisrt imprint
    const firstImprint =
      this.imprintsSorted.length > 0
        ? this.imprintsSorted.reduce((prev, current) =>
            prev.number < current.number ? prev : current
          )
        : null;

    // if it is a first imprint
    if (!this.activeImprint && firstImprint._id && imprint._id === firstImprint._id) {
      return `${baseClasses} bg-blue-500 ring-4 ring-blue-200`;
    }
    return `${baseClasses} bg-gray-300`;
  }

  /**
   * Returns the class names for the imprint text based on its current status
   * @param imprint The imprint for which the text class names are returned
   * @returns The class names for the imprint text
   */
  getImprintTextClass(imprint: Imprint): string {
    const baseClasses = 'font-medium mb-1';

    // 1 If the imprint is completed, it is displayed in green
    if (imprint.status === 'completed') {
      return `${baseClasses} text-green-500`;
    }

    // 2 If the imprint is in progress (active), it is displayed in blue
    if (this.activeImprint && imprint._id === this.activeImprint._id) {
      return `${baseClasses} text-blue-500`;
    }

    // 3 Find the first imprint (the one with the smallest number)
    const firstImprint =
      this.imprintsSorted.length > 0
        ? this.imprintsSorted.reduce((prev, current) =>
            prev.number < current.number ? prev : current
          )
        : null;

    // 4 If the quiz has not started and it's the first imprint, it should be blue
    if (!this.activeImprint && firstImprint && imprint._id === firstImprint._id) {
      return `${baseClasses} text-blue-500`;
    }

    // 5 All other imprints (not reached) are displayed in gray
    return `${baseClasses} text-gray-600`;
  }

  /**
   * Get the score for a specific imprint from the scores map
   * @param imprintId The ID of the imprint
   * @returns The score for the imprint, or null if not available
   */
  getImprintScore(imprintId: string): number | null {
    return this.imprintScores.get(imprintId) || null;
  }

  /**
   * Check if an imprint has a score (including score of 0)
   * @param imprintId The ID of the imprint
   * @returns True if the imprint has a score, false otherwise
   */
  hasImprintScore(imprintId: string): boolean {
    return this.imprintScores.has(imprintId);
  }

  /**
   * Get the category for a specific imprint from the categories map
   * @param imprintId The ID of the imprint
   * @returns The category for the imprint, or null if not available
   */
  getImprintCategory(imprintId: string): string | null {
    return this.imprintCategories.get(imprintId) || null;
  }

  /**
   * Force fetch score for a specific imprint (used when imprint is completed)
   * @param imprintId The ID of the imprint to fetch score for
   */
  forceFetchImprintScore(imprintId: string): void {
    if (this.examId && imprintId) {
      this.fetchImprintScore(imprintId, this.examId, true);
    }
  }

  /**
   * Download the certificate for a specific imprint
   * @param imprintId The ID of the imprint to download certificate for
   */
  downloadImprintCertificate(imprintId: string): void {
    if (!this.examId || !imprintId) {
      this._snackBar.open('Exam or imprint not found. Please try again later.', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
      });
      return;
    }

    // Set loading state for this specific imprint
    this.downloadingImprintCertificates.set(imprintId, true);
    this.cd.detectChanges();

    this.imprintService.getImprintCertificate(this.examId, imprintId).subscribe(
      (res) => {
        this.downloadingImprintCertificates.set(imprintId, false);
        if (res && res.success && res.certificatePath) {
          window.open(res.certificatePath, '_blank');
        } else {
          this._snackBar.open('Unable to retrieve certificate.', 'Close', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
        }
        this.cd.detectChanges();
      },
      (error) => {
        this.downloadingImprintCertificates.set(imprintId, false);
        const processedError = this._errorHandlingService.processError(error);
        this._snackBar.open(processedError.message, 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
        this.cd.detectChanges();
      }
    );
  }

  /**
   * Check if a certificate is being downloaded for a specific imprint
   * @param imprintId The ID of the imprint to check
   * @returns True if the certificate is being downloaded, false otherwise
   */
  isDownloadingImprintCertificate(imprintId: string): boolean {
    return this.downloadingImprintCertificates.get(imprintId) || false;
  }

  /**
   * Get the button styles for a specific imprint based on its color
   * @param imprint The imprint to get styles for
   * @returns Object with CSS styles
   */
  getImprintButtonStyles(imprint: Imprint): any {
    // This method is kept for compatibility but styles are now applied inline
    return {};
  }

  /**
   * Get the description of the active imprint (or next imprint if none is active)
   * Supports multiple languages (fr/en)
   * @returns The description text with proper line breaks
   */
  getActiveImprintDescription(): string {
    const imprint = this.activeImprint || this.nextImprint;
    if (!imprint) {
      return '';
    }

    const description = (imprint as any).description;

    if (!description || typeof description !== 'string') {
      return '';
    }

    return description;
  }

  /**
   * Check if current evaluation is in program context
   */
  isInProgramContext(): boolean {
    const context = this.quizService.getEvaluationContext();
    return context.context === 'program' && !!context.programId;
  }
}
