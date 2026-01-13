import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { first, Subject, takeUntil, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Quiz, Child, Question, Imprint, Variable } from 'app/core/quiz/quiz.types';
import { Option } from 'app/core/option/option.types';
import { QuizService } from 'app/core/quiz/quiz.service';
import { AssessmentJourneyModalComponent } from '../assessment-journey-modal/assessment-journey-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { ExamService } from 'app/core/exam/exam.service';
import { Exam } from 'app/core/exam/exam.types';
import { ProgramService } from 'app/core/program/program.service';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ErrorHandlingService, ErrorInfo } from 'app/core/error/error-handling.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';

interface Project {
  _id: string;
  title: string;
  activitySector: string;
  amount: number;
  financingNeeds: number;
  location?: {
    country: string[];
    city: string[];
  };
}

@Component({
  selector: 'app-assessment-quiz',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTooltipModule,
    MatSnackBarModule,
    RouterModule,
    PageErrorComponent,
  ],
  templateUrl: './assessment-quiz.component.html',
})
export class AssessmentQuizComponent implements OnInit, OnDestroy {
  /**
   * ----------------------
   * Component Properties
   * ----------------------
   * Core properties and state management for the quiz component
   */
  private _unsubscribeAll: Subject<void> = new Subject<void>();
  quiz!: Quiz;
  options: Option[] = [];
  leftOptions: Option[] = [];
  middleOptions: Option[] = [];
  rightOptions: Option[] = [];
  protected readonly Math = Math;

  private hasShownModal = false;
  isLoading: boolean = true;
  isMobileProgressOpen: boolean = false;
  /** Ensure skeleton is visible for at least this many milliseconds */
  private readonly minSkeletonDurationMs: number = 1000;
  private loadingStartedAtMs: number = 0;

  currentProject: Project | null = null;
  errorInfo: ErrorInfo | null = null;

  // Context management
  evaluationContext: 'standalone' | 'program' = 'standalone';
  programId: string | null = null;
  projectId: string | null = null;

  /**
   * Get current date for assessment display
   * @returns Current date
   */
  getCurrentDate(): Date {
    return new Date();
  }

  /**
   * Toggle mobile progress sidebar visibility
   */
  toggleMobileProgress(): void {
    this.isMobileProgressOpen = !this.isMobileProgressOpen;
  }

  /**
   * Component constructor
   * @param _quizService - Service for managing quiz state and operations
   * @param _snackBar - Service for displaying snackbar notifications
   */
  constructor(
    private _quizService: QuizService,
    private _snackBar: MatSnackBar,
    private _dialog: MatDialog,
    private examService: ExamService,
    private programService: ProgramService,
    private route: ActivatedRoute,
    private _cdr: ChangeDetectorRef,
    private readonly _errorHandlingService: ErrorHandlingService
  ) {}

  /**
   * ----------------------
   * Lifecycle Hooks
   * ----------------------
   * Angular lifecycle hook implementations
   */

  /**
   * Initialize the component
   * Sets up subscriptions and initializes the quiz
   */
  ngOnInit(): void {
    // *******************************************************
    this.isLoading = true;
    this.errorInfo = null;
    this.loadingStartedAtMs = performance.now();

    // Check for context in query parameters
    this.route.queryParams.pipe(takeUntil(this._unsubscribeAll)).subscribe((queryParams) => {
      if (queryParams['context'] === 'program' && queryParams['programId']) {
        this.evaluationContext = 'program';
        this.programId = queryParams['programId'];
        this.projectId = queryParams['projectId'] || null;

        // Pass context to quiz service with projectId
        this._quizService.setEvaluationContext('program', this.programId, this.projectId);

        console.log('Program context set:', {
          context: this.evaluationContext,
          programId: this.programId,
          projectId: this.projectId,
        });
      } else {
        // Ensure standalone context is set
        this._quizService.setEvaluationContext('standalone');
      }
    });

    //  Fallback to localStorage if projectId not in query params
    const storedExam = localStorage.getItem('currentExam');
    if (storedExam) {
      try {
        const examData = JSON.parse(storedExam);
        if (examData.projectId && !this.projectId) {
          this.projectId = examData.projectId;
          console.log('Project ID retrieved from localStorage:', this.projectId);
        }
      } catch (e) {
        console.warn('Failed to parse currentExam from localStorage', e);
      }
    }

    this.route.params.pipe(takeUntil(this._unsubscribeAll)).subscribe((params) => {
      const examId = params['id'];
      if (examId) {
        this.loadExamData(examId);
      } else {
        this.loadExamData('');
      }
    });

    this._quizService.quiz$.pipe(takeUntil(this._unsubscribeAll)).subscribe({
      next: (quiz) => {
        // Don't process quiz data if there's an error
        if (this.errorInfo) {
          return;
        }
        if (quiz) {
          this.quiz = quiz;
          const elapsed = performance.now() - this.loadingStartedAtMs;
          const remaining = Math.max(this.minSkeletonDurationMs - elapsed, 0);
          if (remaining > 0) {
            setTimeout(() => {
              if (!this.errorInfo) {
                this.isLoading = false;
                this._cdr.detectChanges();
              }
            }, remaining);
          } else {
            if (!this.errorInfo) {
              this.isLoading = false;
              this._cdr.detectChanges();
            }
          }
          const currentQuestion = this.getCurrentQuestion();
          if (currentQuestion) {
            this.options = this._quizService.getOptionsByWeighting(currentQuestion.weighting);
            // Organize the options into groups based on their position
            this.leftOptions = this.options
              .filter((opt) => opt.position === 'left')
              .sort((a, b) => a.value - b.value);

            this.middleOptions = this.options
              .filter((opt) => opt.position === 'center')
              .sort((a, b) => a.value - b.value);

            this.rightOptions = this.options
              .filter((opt) => opt.position === 'right')
              .sort((a, b) => a.value - b.value);
          }
        }
      },
      // Handle errors using the centralized error handling service for consistent UX
      error: (error) => {
        this.isLoading = false;
        this.errorInfo = this._errorHandlingService.processError(error);
        this._cdr.detectChanges();
      },
    });
  }

  /**
   * Load exam data by ID
   * @param examId - The exam ID to load
   */
  private loadExamData(examId: string): void {
    this.examService
      .getExamById(examId)
      .pipe(
        map((examDetails) => {
          if (!examDetails || !examDetails.exam) {
            throw {
              status: 404,
              error: {},
            };
          }
          return examDetails;
        }),
        catchError((error) => {
          this.isLoading = false;
          this.errorInfo = this._errorHandlingService.processError(error);
          this._cdr.detectChanges();
          return throwError(() => error);
        })
      )
      .subscribe({
        next: (examDetails) => {
          // Don't process if there's already an error
          if (this.errorInfo) {
            return;
          }
          // Set the programId in the ProgramService
          if (examDetails.exam.programId?._id) {
            this.programService.setCurrentProgramId(examDetails.exam.programId._id);
          }
          // Update localStorage with complete exam information
          const examData = {
            _id: examDetails.exam._id,
            projectId: examDetails.exam.project?._id,
            aim: examDetails.exam.aim,
            amount: examDetails.exam.amount,
            status: examDetails.exam.status,
            audited: examDetails.exam.audited,
          };
          localStorage.setItem('currentExam', JSON.stringify(examData));

          // Load project information directly from exam data
          if (examDetails.project) {
            this.currentProject = {
              _id: examDetails.project._id,
              title: examDetails.project.title || '',
              activitySector: examDetails.project.activitySector || '',
              amount: examDetails.project.financingNeeds || 0,
              location: examDetails.project.location || { country: [], city: [] },
              financingNeeds: examDetails.project.financingNeeds || 0,
            };
          }
          // Initialize or continue the quiz based on exam status
          if (examDetails.exam.status === 'in progress') {
            this._quizService.initializeContinueQuiz(examId);
          } else if (examDetails.exam.status === 'todo') {
            this._quizService.initializeQuiz(examId);
          } else if (examDetails.exam.status === 'completed') {
          }
        },
      });
  }

  /**
   * Cleanup component resources
   * Unsubscribe from all subscriptions
   */
  ngOnDestroy(): void {
    this._unsubscribeAll.next();
    this._unsubscribeAll.complete();
  }

  /**
   * Retry loading quiz data
   */
  retryLoad(): void {
    this.errorInfo = null;
    this.isLoading = true;
    this.loadingStartedAtMs = performance.now();
    this.route.params.pipe(first()).subscribe((params) => {
      const examId = params['id'] || '';
      this.loadExamData(examId);
    });
  }

  /**
   * ----------------------
   * Quiz Navigation
   * ----------------------
   * Functions for managing quiz navigation and flow
   */

  /**
   * Navigate to the next question
   */
  nextQuestion(): void {
    this._quizService.navigateNext();
  }

  /**
   * Navigate to the previous question
   */
  previousQuestion(): void {
    this._quizService.navigatePrevious();
  }

  /**
   * Check if navigation to next question is possible
   * @returns boolean indicating if next navigation is allowed
   */
  canNavigateNext(): boolean {
    return this._quizService.canNavigateNext();
  }

  /**
   * ----------------------
   * Question & Answer Management
   * ----------------------
   * Functions for managing questions and answers
   */

  /**
   * Get the current question being displayed
   * @returns Current question object or null
   */
  getCurrentQuestion(): Question | null {
    if (!this.quiz?.currentChild) return null;
    return this.quiz.currentChild.questions[this.quiz.currentQuestionIndex];
  }

  /**
   * Get the total number of questions in current child
   * @returns Total number of questions
   */
  getTotalQuestions(): number {
    return this.quiz?.currentChild?.questions?.length || 0;
  }

  /**
   * Handle option selection for current question
   * @param option Selected option
   */
  selectOption(option: Option): void {
    const currentQuestion = this.getCurrentQuestion();
    if (currentQuestion) {
      this._quizService.selectAnswer(currentQuestion, option);
    }
  }

  /**
   * Check if a specific option is selected for current question
   * @param option Option to check
   * @returns boolean indicating if option is selected
   */
  isOptionSelected(option: Option): boolean {
    const currentQuestion = this.getCurrentQuestion();
    return currentQuestion?.selectedOption?._id === option._id;
  }

  /**
   * ----------------------
   * UI Display Helpers
   * ----------------------
   * Functions for managing UI display logic
   */

  /**
   * Get the width for progress bar
   * @returns CSS string for progress bar width
   */
  getProgressBarWidth(): string {
    return `${this.quiz?.currentImprint?.progress || 0}%`;
  }

  /**
   * Display information about a child section
   * @param child Child section to display info about
   */
  showChildInfo(child: Child): void {
    if (!child) return;
    this._snackBar.open(child.name, 'Close', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: ['info-snackbar'],
    });
  }

  /**
   * Apply dynamic color to snackbar
   * @param snackBarRef Reference to the opened snackbar
   * @param color Color to apply
   */
  private applySnackbarColor(snackBarRef: any, color: string): void {
    snackBarRef.afterOpened().subscribe(() => {
      // Use setTimeout to ensure DOM is fully rendered
      setTimeout(() => {
        const snackbarElements = document.querySelectorAll('.info-snackbar .mdc-snackbar__surface');
        // Get the last opened snackbar (most recent)
        if (snackbarElements.length > 0) {
          const surface = snackbarElements[snackbarElements.length - 1] as HTMLElement;
          surface.style.backgroundColor = color;
          surface.style.color = '#ffffff';

          // Style the action button
          const parent = surface.closest('.info-snackbar') as HTMLElement;
          if (parent) {
            const actionButton = parent.querySelector(
              '.mdc-snackbar__actions .mdc-button'
            ) as HTMLElement;
            if (actionButton) {
              actionButton.style.color = '#ffffff';
            }
          }
        }
      }, 100);
    });
  }

  /**
   * Show dimension objective in a snackbar
   * @param variable Variable (dimension) to show objective for
   */
  showDimensionInfo(variable: Variable): void {
    if (!variable?.objective) return;
    const imprintColor = this.quiz?.currentImprint?.color || '#324894';
    const snackBarRef = this._snackBar.open(variable.objective, 'Close', {
      duration: 0, // Keep open indefinitely until user closes manually
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: ['info-snackbar'],
    });

    this.applySnackbarColor(snackBarRef, imprintColor);
  }

  /**
   * Show variable definition in a snackbar
   * @param child Child (variable) to show definition for
   */
  showVariableDefinition(child: Child): void {
    if (!child?.definition) return;
    const imprintColor = this.quiz?.currentImprint?.color || '#324894';
    const snackBarRef = this._snackBar.open(child.definition, 'Close', {
      duration: 0, // Keep open indefinitely until user closes manually
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: ['info-snackbar'],
    });

    this.applySnackbarColor(snackBarRef, imprintColor);
  }

  /**
   * Show importance questions explanation in a snackbar
   * Static text explaining the purpose of importance questions
   */
  showImportanceInfo(): void {
    const importanceText =
      'These importance questions allow you to indicate the level of importance you assign to each element within this dimension. This helps prioritize the aspects that matter most to you and ensures your assessment reflects your true priorities.';
    const imprintColor = this.quiz?.currentImprint?.color || '#324894';
    const snackBarRef = this._snackBar.open(importanceText, 'Close', {
      duration: 0, // Keep open indefinitely until user closes manually
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: ['info-snackbar'],
    });

    this.applySnackbarColor(snackBarRef, imprintColor);
  }

  /**
   * ----------------------
   * Status & Class Helpers
   * ----------------------
   * Functions for managing status and CSS classes
   */

  /**
   * Get the appropriate CSS class for imprint
   * @param imprint Current imprint
   * @returns CSS class string
   */
  getImprintClass(imprint: Imprint): string {
    return this._quizService.getImprintClass(imprint);
  }

  /**
   * Get the appropriate icon for imprint
   * @param imprint Current imprint
   * @returns Icon name string
   */
  getImprintIcon(imprint: Imprint): string {
    return this._quizService.getImprintIcon(imprint);
  }

  /**
   * Get CSS class for dimension
   * @param dimension Current dimension
   * @returns CSS class string
   */
  getDimensionClass(dimension: Variable): string {
    // Check if this is the current dimension
    const isActiveDimension =
      dimension.children.some((variable) => variable._id === this.quiz.currentVariable._id) ||
      (dimension.importanceQuestions?.length > 0 &&
        this.quiz?.currentChild?._id === 'importance_section' &&
        dimension._id === this.quiz.currentVariable._id);

    if (isActiveDimension) {
      // For current dimension, use blue styling without border
      return 'bg-blue-50 shadow-md ring-4 ring-blue-200';
    }

    const status = this._quizService.getDimensionStatus(dimension);
    switch (status) {
      case 'completed':
        return 'bg-green-100';
      case 'in-progress':
        return 'bg-blue-50 ring-4 ring-blue-200';
      default:
        return 'bg-gray-100';
    }
  }

  /**
   * Get icon for dimension
   * @param dimension Current dimension
   * @returns Icon name string
   */
  getDimensionIcon(dimension: Variable): string {
    const status = this._quizService.getDimensionStatus(dimension);
    return status === 'completed' ? 'check_circle' : 'schedule';
  }

  /**
   * Get CSS class for variable
   * @param variable Current variable
   * @returns CSS class string
   */
  getVariableClass(variable: any): string {
    const status = this._quizService.getVariableStatus(variable);
    switch (status) {
      case 'completed':
        return 'bg-green-50';
      case 'in-progress':
        return 'bg-blue-50';
      default:
        return '';
    }
  }

  /**
   * Get text class based on status
   * @param dimension Current dimension
   * @returns CSS class string for text
   */
  getTextClass(dimension: Variable): string {
    const status = this._quizService.getDimensionStatus(dimension);
    switch (status) {
      case 'completed':
        return 'text-green-500';
      case 'in-progress':
        return 'text-blue-900';
      default:
        return 'text-gray-500';
    }
  }

  /**
   * Get common status class based on completion state and active state
   * Unified styling for both variables and importance sections
   * @param isCompleted Whether the item is completed
   * @param isActive Whether the item is currently active
   * @param isInProgress Whether the item is in progress but not active
   * @returns CSS classes string
   */
  getCommonStatusClass(
    isCompleted: boolean,
    isActive: boolean,
    isInProgress: boolean = false
  ): string {
    // Base class that's always applied
    const baseClass = 'w-full';

    // Active state has highest priority - blue background with left border and animations
    if (isActive) {
      return `${baseClass} bg-blue-100 border-l-4 border-blue-500 animate-pulse-gentle current-variable`;
    }

    // Completed state - green background
    if (isCompleted) {
      return `${baseClass} bg-green-200`;
    }

    // In-progress but not active
    if (isInProgress) {
      return `${baseClass} bg-blue-50`;
    }

    // Default/not started state
    return `${baseClass} bg-white text-gray-300`;
  }

  /**
   * Get the CSS classes for variable status visualization
   * @param variable - Variable to get status classes for
   * @returns string of CSS classes
   */
  getVariableStatusClass(variable: any): string {
    const isCurrentVariable = this.quiz?.currentChild?._id === variable._id;
    const status = this._quizService.getVariableStatus(variable);
    const isCompleted = status === 'completed';
    const isInProgress = status === 'in-progress';

    return this.getCommonStatusClass(isCompleted, isCurrentVariable, isInProgress);
  }

  /**
   * Get common icon class based on completion state and active state
   * Unified styling for icons in both variables and importance sections
   * @param isCompleted Whether the item is completed
   * @param isActive Whether the item is currently active
   * @param isInProgress Whether the item is in progress but not active
   * @returns CSS classes for the icon
   */
  getCommonIconClass(
    isCompleted: boolean,
    isActive: boolean,
    isInProgress: boolean = false
  ): string {
    if (isCompleted) {
      return 'text-green-500';
    }

    if (isActive || isInProgress) {
      return 'text-blue-500';
    }

    return 'text-gray-400';
  }

  /**
   * Get common icon name based on completion state and active state
   * @param isCompleted Whether the item is completed
   * @param isActive Whether the item is currently active
   * @returns Material icon name
   */
  getCommonIconName(isCompleted: boolean, isActive: boolean): string {
    if (isCompleted) {
      return 'check_circle';
    }

    if (isActive) {
      return 'pending';
    }

    return 'radio_button_unchecked';
  }

  /**
   * Get the icon class based on variable status
   * @param variable - Variable to get icon class for
   * @returns string of CSS classes
   */
  getVariableIconClass(variable: any): string {
    const isCurrentVariable = this.quiz?.currentChild?._id === variable._id;
    const status = this._quizService.getVariableStatus(variable);
    const isCompleted = status === 'completed';
    const isInProgress = status === 'in-progress';

    return this.getCommonIconClass(isCompleted, isCurrentVariable, isInProgress);
  }

  /**
   * Get the variable status icon, with 'pending' for current variable
   * @param variable - Variable to get icon for
   * @returns Material icon name
   */
  getVariableStatusIcon(variable: any): string {
    const isCurrentVariable = this.quiz?.currentChild?._id === variable._id;
    const status = this._quizService.getVariableStatus(variable);
    const isCompleted = status === 'completed';

    return this.getCommonIconName(isCompleted, isCurrentVariable);
  }

  /**
   * Get common text class based on completion and active states
   * @param isCompleted Whether the item is completed
   * @param isActive Whether the item is currently active
   * @param isInProgress Whether the item is in progress
   * @returns CSS classes for text
   */
  getCommonTextClass(
    isCompleted: boolean,
    isActive: boolean,
    isInProgress: boolean = false
  ): string {
    if (isCompleted) {
      return 'text-green-700 font-medium';
    }

    if (isActive || isInProgress) {
      return 'text-blue-700 font-medium';
    }

    return 'text-gray-400';
  }

  /**
   * Get text color class based on variable status
   * @param variable - Variable to get text class for
   * @returns string of CSS classes
   */
  getVariableTextClass(variable: any): string {
    const isCurrentVariable =
      this.isCurrentVariable(variable) || variable._id === this.quiz.currentVariable._id;
    const status = this._quizService.getVariableStatus(variable);
    const isCompleted = status === 'completed';
    const isInProgress = status === 'in-progress';

    return this.getCommonTextClass(isCompleted, isCurrentVariable, isInProgress);
  }

  /**
   * Check if dimension is currently active in the quiz flow
   * @param dimension - Dimension to check
   * @returns boolean indicating active state
   */
  isCurrentDimension(dimension: Variable): boolean {
    if (!this.quiz?.currentVariable) return false;
    return dimension.children.some((variable) => variable._id === this.quiz.currentVariable._id);
  }

  /**
   * Check if variable is currently active in the quiz flow
   * @param variable - Variable to check
   * @returns boolean indicating active state
   */
  isCurrentVariable(variable: any): boolean {
    return this.quiz?.currentChild?._id === variable._id;
  }

  /**
   * ----------------------
   * Toggle & Calculation Functions
   * ----------------------
   * Functions for handling toggles and calculations
   */

  /**
   * Toggle imprint expansion
   * @param imprint Imprint to toggle
   */
  toggleImprint(imprint: Imprint): void {
    this._quizService.toggleImprint(imprint);
  }

  /**
   * Toggle variable expansion
   * @param variable Variable to toggle
   */
  toggleVariable(variable: Variable): void {
    if (variable.status !== 'not-started') {
      variable.isExpanded = !variable.isExpanded;
      this._quizService.quiz$.pipe(first()).subscribe((quiz) => {
        if (quiz) {
          this._quizService.updateQuiz(quiz);
        }
      });
    }
  }

  /**
   * Calculate progress for dimension
   * @param dimension Dimension to calculate progress for
   * @returns Progress percentage
   */
  calculateProgress(dimension: Variable): number {
    // If the dimension doesn't include importance questions, use the default calculation
    if (!dimension.importanceQuestions || dimension.importanceQuestions.length === 0) {
      return this._quizService.calculateDimensionProgress(dimension);
    }

    // Calculate importance progress (answered / total)
    const importanceTotal = dimension.importanceQuestions.length;
    const importanceAnswered = dimension.importanceQuestions.filter((q) => q.selectedOption).length;
    const importanceProgress =
      importanceTotal > 0 ? (importanceAnswered / importanceTotal) * 100 : 0;

    // Calculate evaluation progress from children - already in percentage (0-100)
    const evaluationProgress = this._quizService.calculateDimensionProgress(dimension);

    // Weighted average: importance counts for 30%, evaluation for 70%
    // Both are already in percentage form (0-100)
    const combinedProgress = importanceProgress * 0.3 + evaluationProgress * 0.7;

    // Ensure the progress never exceeds 100%
    return Math.min(combinedProgress, 100);
  }

  /**
   * Check if dimension can be expanded
   * @param dimension Dimension to check
   * @returns boolean indicating if dimension can be expanded
   */
  canExpand(dimension: Variable): boolean {
    const status = this._quizService.getDimensionStatus(dimension);
    return status === 'in-progress' || status === 'completed';
  }

  /**
   * Toggle dimension expansion state and update UI
   * @param dimension - Dimension to toggle
   */
  toggleDimension(dimension: Variable): void {
    this._quizService.toggleDimension(dimension);
  }

  private showJourneyModal(): void {
    // Show modal after a short delay to ensure data is loaded
    setTimeout(() => {
      this._dialog.open(AssessmentJourneyModalComponent, {
        width: '1050px',
        maxWidth: '100vw',
        height: '800vh',
        maxHeight: '100vh',
        disableClose: true,
      });
    }, 1000);
  }
  // new

  /**
   * Checks if we are currently in the importance section of a dimension
   */

  isImportanceSection(): boolean {
    return this.quiz?.currentChild?._id === 'importance_section';
  }

  /**
   * Gets the title of the current section
   */

  getCurrentSectionTitle(): string {
    if (this.isImportanceSection()) {
      return `${this.quiz.currentVariable.name} - Importance`;
    }
    return this.quiz?.currentChild?.name || '';
  }

  /**
   * Checks if a variable has completed its importance section
   */

  hasCompletedImportance(variable: Variable): boolean {
    return (variable.importanceProgress || 0) === 100;
  }
  /**
   * Gets the CSS class for the importance section of a variable
   */

  getImportanceSectionClass(variable: Variable): string {
    if (!variable.importanceQuestions?.length) return 'hidden';

    const isCurrentImportanceSection = this.isCurrentImportanceSection(variable);
    const isCompleted = this.hasCompletedImportance(variable);
    const isInProgress = (variable.importanceProgress || 0) > 0 && !isCompleted;

    return this.getCommonStatusClass(isCompleted, isCurrentImportanceSection, isInProgress);
  }

  /**
   * Check if the importance section of a variable is currently active
   */
  isCurrentImportanceSection(variable: Variable): boolean {
    return this.isImportanceSection() && this.quiz.currentVariable._id === variable._id;
  }

  /**
   * Returns the (1-based) index of the current module (currentVariable) in the list of variables of currentImprint
   */
  getCurrentVariableIndex(): number {
    if (!this.quiz?.currentImprint?.variables || !this.quiz?.currentVariable) return 0;
    return (
      this.quiz.currentImprint.variables.findIndex((v) => v._id === this.quiz.currentVariable._id) +
      1
    );
  }
}
