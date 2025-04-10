import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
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
import { Router } from '@angular/router';

@Component({
    selector: 'app-assessment-journey-modal',
    standalone: true,
    imports: [
        CommonModule,
        MatIconModule,
        MatDialogModule,
        MatButtonModule,
        MatCardModule,
    ],
    templateUrl: './assessment-journey-modal.component.html',
    styleUrls: ['./assessment-journey-modal.component.scss'],
})
export class AssessmentJourneyModalComponent implements OnInit {
    imprintsSorted: Imprint[] = [];
    activeImprint: Imprint | null = null;
    nextImprint: Imprint | null = null;
    currentImprintIndex: number = 0;
    showCertificateInfo = true;
    scoreImprint: number | null = null;
    scoreIndex: number = 0;
    examId: string;

    constructor(
        private readonly imprintService: ImprintService,
        private readonly quizService: QuizService,
        private readonly dialogRef: MatDialogRef<AssessmentJourneyModalComponent>,
        private readonly programService: ProgramService,
        private readonly examService: ExamService,
        private readonly cd: ChangeDetectorRef,
        private readonly router: Router
    ) {}

    ngOnInit(): void {
        // Retrieve the examId from localStorage
        const storedExam = localStorage.getItem('currentExam');
        if (storedExam) {
            const examData = JSON.parse(storedExam);
            this.examId = examData._id;
            // Load the initial score
            if (this.examId) {
                this.fetchIndexScore(this.examId);
            }
        }

        // Combine the quiz and imprint loading to ensure both are available
        combineLatest([
            this.quizService.quiz$,
            this.programService.currentProgramId$.pipe(
                filter((id) => !!id),
                switchMap((id) => this.imprintService.getImprintsProgram(id)),
                map((imprints) => {
                    // Assurez-vous que chaque imprint a une propriété status par défaut
                    return imprints
                        .map((imprint) => ({
                            ...imprint,
                            status: imprint.status || 'not-started',
                        }))
                        .sort((a, b) => a.number - b.number);
                })
            ),
        ]).subscribe(([quiz, sortedImprints]) => {
            // Debug log pour vérifier les imprints
            console.log('Imprints récupérés:', sortedImprints);

            this.imprintsSorted = sortedImprints;
            if (quiz?.currentImprint) {
                // If it's the first imprint and the quiz hasn't started yet (progress = 0),
                // we don't consider this imprint as active.
                if (
                    quiz.currentImprint.number === 1 &&
                    quiz.currentImprint.progress === 0
                ) {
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

            // Force la détection des changements après avoir mis à jour les données
            this.cd.detectChanges();
        });
    }

    /**
     * fetch Imprint score
     */
    fetchImprintScore(imprintId: string, examId: string) {
        if (!imprintId || !examId) {
            console.warn('Missing imprintId or examId for score fetch');
            return;
        }

        this.imprintService.getImprintScore(imprintId, examId).subscribe(
            (score) => {
                if (score !== null && score !== undefined) {
                    this.scoreImprint = score;
                    this.cd.detectChanges(); // Force the update of the display
                }
            },
            (error) => {
                console.error('Error retrieving score:', error);
                this.scoreImprint = null;
                this.cd.detectChanges();
            }
        );
    }

    /**
     * fetch Index score
     */
    fetchIndexScore(examId: string) {
        if (!examId) {
            console.warn('Missing examId for index score fetch');
            return;
        }

        this.imprintService.getExamScore(examId).subscribe(
            (data) => {
                if (
                    data &&
                    data.score &&
                    typeof data.score.confidenceIndex === 'number'
                ) {
                    this.scoreIndex = data.score.confidenceIndex;
                    this.cd.detectChanges();
                } else {
                    console.warn('Invalid score data received:', data);
                    this.scoreIndex = 0;
                    this.cd.detectChanges();
                }
            },
            (error) => {
                console.error('Error retrieving score:', error);
                this.scoreIndex = 0;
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
        }

        // Update the status of the active imprint
        this.activeImprint = activeImprint;

        // Fetch the score
        this.fetchImprintScore(activeImprint._id, this.examId);

        // Fetch exam score when imprint is finished
        this.fetchIndexScore(this.examId);

        // If the active imprint is finished (progress === 100), mark it as completed
        // Specifically, if it's the last imprint, it should be marked as "completed"
        if (activeImprint.progress === 100) {
            this.activeImprint.status = 'completed';
        } else {
            this.activeImprint.status = 'in-progress';
        }

        // Set the next imprint if there is one
        if (this.currentImprintIndex < this.imprintsSorted.length - 1) {
            this.nextImprint =
                this.imprintsSorted[this.currentImprintIndex + 1];
            this.nextImprint.status = 'not-started';
        } else {
            this.nextImprint = null;
        }

        // For clarity, if it's the last imprint and it's finished,
        // ensure it is marked as completed in the timeline.
        if (!this.nextImprint && activeImprint.progress === 100) {
            this.imprintsSorted[this.currentImprintIndex].status = 'completed';
        }

        // Reset the status of the following imprints (if any)
        for (
            let i = this.currentImprintIndex + 2;
            i < this.imprintsSorted.length;
            i++
        ) {
            this.imprintsSorted[i].status = 'not-started';
        }
    }

    /**
     * Navigates to the assessment list page
     */
    navigateToAssessmentList() {
        this.router.navigate(['/assessment/list']);
        this.close();
    }

    /**
     * Closes the current dialog or window
     */
    close(): void {
        this.dialogRef.close();
    }

    /**
     * Annule l'opération en cours et ferme la modal
     */
    cancel(): void {
        this.close();
    }

    /**
     * Starts the imprint process and closes the current dialog
     */
    startImprint(): void {
        this.close();
    }

    /**
     * Checks if the given imprint is the next one to complete after the active imprint
     * @param imprint The imprint to check
     * @param activeImprint The current active imprint
     * @returns True if the imprint is the next one to complete, false otherwise
     */
    isNextImprint(imprint: Imprint, activeImprint: Imprint | null): boolean {
        if (!activeImprint || !this.imprintsSorted.length) return false;
        const currentIndex = this.imprintsSorted.findIndex(
            (imp) => imp._id === activeImprint._id
        );
        if (
            currentIndex === -1 ||
            currentIndex >= this.imprintsSorted.length - 1
        )
            return false;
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

        // Si c'est le premier imprint ou l'imprint actif
        if (this.activeImprint && imprint._id === this.activeImprint._id) {
            return `${baseClasses} bg-blue-500 ring-4 ring-blue-200`;
        }
        if (this.nextImprint && imprint._id === this.nextImprint._id) {
            return `${baseClasses} bg-yellow-500 ring-4 ring-yellow-200`;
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
        if (
            !this.activeImprint &&
            firstImprint &&
            imprint._id === firstImprint._id
        ) {
            return `${baseClasses} text-blue-500`;
        }

        // 5 If it's the next imprint to complete, it is displayed in yellow
        if (this.nextImprint && imprint._id === this.nextImprint._id) {
            return `${baseClasses} text-yellow-600`;
        }

        // 6 All other imprints (not reached) are displayed in gray
        return `${baseClasses} text-gray-600`;
    }
}
