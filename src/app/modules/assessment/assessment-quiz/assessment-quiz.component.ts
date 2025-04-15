import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { first, Subject, takeUntil } from 'rxjs';
import {
    Quiz,
    Child,
    Question,
    Imprint,
    Variable,
} from 'app/core/quiz/quiz.types';
import { Option } from 'app/core/option/option.types';
import { QuizService } from 'app/core/quiz/quiz.service';
import { AssessmentJourneyModalComponent } from '../assessment-journey-modal/assessment-journey-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { ExamService } from 'app/core/exam/exam.service';
import { Exam } from 'app/core/exam/exam.types';
import { ProgramService } from 'app/core/program/program.service';
import { ActivatedRoute } from '@angular/router';
import { ProjectService } from 'app/modules/admin/dashboards/project/project.service';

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

    /**
     * Assessment information object containing business details
     */
    assessmentInfo = {
        _id: '',
        business: 'company',
        objective: '',
        institution: '',
        program: '',
        projectTitle: '',
        projectSector: '',
        projectLocation: {
            country: '',
            city: '',
        },
    };

    private hasShownModal = false;
    isLoading: boolean = true;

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
        private projectService: ProjectService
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
        this.isLoading = true;
        // Retrieve the exam ID from the URL
        this.route.params.subscribe((params) => {
            const examId = params['id'];
            if (examId) {
                // Fetch the exam details
                this.examService
                    .getExamById(examId)
                    .subscribe((examDetails) => {
                        if (examDetails && examDetails.exam) {
                            // Update assessment information---------------------------------------
                            this.assessmentInfo._id = examDetails.exam._id;
                            this.assessmentInfo.objective =
                                examDetails.exam.aim;
                            this.assessmentInfo.institution =
                                examDetails.exam.institutionId?.name || '';
                            this.assessmentInfo.program =
                                examDetails.exam.programId?.name || '';

                            // Set the programId in the ProgramService---------------------------------
                            if (examDetails.exam.programId?._id) {
                                this.programService.setCurrentProgramId(
                                    examDetails.exam.programId._id
                                );
                            }

                            // Update localStorage with complete exam information----------------------------
                            const examData = {
                                _id: examDetails.exam._id,
                                projectId: examDetails.exam.projectId?._id,
                                aim: examDetails.exam.aim,
                                amount: examDetails.exam.amount,
                                status: examDetails.exam.status,
                                audited: examDetails.exam.audited,
                            };
                            localStorage.setItem(
                                'currentExam',
                                JSON.stringify(examData)
                            );

                            // Récupérer les informations du projet associé à l'examen
                            this.loadProjectInfo(examDetails.exam.projectId);

                            // Initialize or continue the quiz based on exam status
                            if (examDetails.exam.status === 'in_progress') {
                                console.log(
                                    'Continuing quiz with examId:',
                                    examId
                                );
                                this._quizService.initializeContinueQuiz(
                                    examId
                                );
                            } else {
                                console.log(
                                    'Starting new quiz with examId:',
                                    examId
                                );
                                this._quizService.initializeQuiz(examId);
                            }
                        } else {
                            console.error('Invalid exam data:', examDetails);
                        }
                    });
            }
        });

        this._quizService.quiz$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((quiz) => {
                if (quiz) {
                    this.quiz = quiz;
                    this.isLoading = false;
                    this._cdr.detectChanges();
                    const currentQuestion = this.getCurrentQuestion();
                    if (currentQuestion) {
                        this.options = this._quizService.getOptionsByWeighting(
                            currentQuestion.weighting
                        );
                        // Organize the options into groups based on their position
                        this.leftOptions = this.options.filter(
                            (opt) => opt.position === 'left'
                        );
                        this.middleOptions = this.options.filter(
                            (opt) => opt.position === 'center'
                        );
                        this.rightOptions = this.options.filter(
                            (opt) => opt.position === 'right'
                        );
                    }
                }
            });
    }

    /**
     * Charge les informations du projet associé à l'examen
     * @param projectId - ID du projet à charger
     */
    private loadProjectInfo(projectId: string): void {
        // Vérifier d'abord si les informations du projet sont dans le localStorage
        const storedProject = localStorage.getItem('currentProject');

        if (storedProject) {
            try {
                const projectData = JSON.parse(storedProject);
                // Vérifier si le projet stocké correspond à celui de l'examen
                if (projectData._id === projectId) {
                    this.updateProjectInfo(projectData);
                    return;
                }
            } catch (error) {
                console.error('Error parsing stored project data:', error);
            }
        }

        // Si pas de projet dans le localStorage ou si ce n'est pas le bon projet,
        // récupérer les informations via l'API
        // this.projectService.getProjectById(projectId).subscribe({
        //     next: (project) => {
        //         if (project) {
        //             // Mettre à jour les informations du projet
        //             this.updateProjectInfo(project);

        //             // Stocker le projet dans le localStorage
        //             localStorage.setItem(
        //                 'currentProject',
        //                 JSON.stringify(project)
        //             );
        //         } else {
        //             console.error('Project not found:', projectId);
        //         }
        //     },
        //     error: (error) => {
        //         console.error('Error fetching project:', error);
        //     },
        // });
    }

    /**
     * Met à jour les informations du projet dans l'objet assessmentInfo
     * @param project - Données du projet
     */
    private updateProjectInfo(project: any): void {
        this.assessmentInfo.projectTitle = project.title || '';
        this.assessmentInfo.projectSector = project.activitySector || '';

        // Extraire les informations de localisation
        if (project.location) {
            this.assessmentInfo.projectLocation.country =
                project.location.country && project.location.country.length > 0
                    ? project.location.country[0]
                    : '';

            this.assessmentInfo.projectLocation.city =
                project.location.city && project.location.city.length > 0
                    ? project.location.city[0]
                    : '';
        }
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
        // Vérify it is the current dimension BEFORE checking status
        const isActiveDimension = dimension.children.some(
            (variable) => variable._id === this.quiz.currentVariable._id
        );

        if (isActiveDimension) {
            const hasProgress = dimension.progress > 0;
            // Use different styling for active with/without progress
            return hasProgress
                ? 'bg-blue-50 border-l-4 border-blue-500 shadow-sm'
                : 'bg-blue-50/50 border-l-4 border-blue-500 shadow-sm';
        }

        const status = this._quizService.getDimensionStatus(dimension);
        switch (status) {
            case 'completed':
                return 'bg-[#F1FFF8]';
            case 'in-progress':
                return 'bg-blue-50';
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
     * Get the CSS classes for variable status visualization
     * @param variable - Variable to get status classes for
     * @returns string of CSS classes
     */
    getVariableStatusClass(variable: any): string {
        if (this.quiz?.currentChild?._id === variable._id) {
            return 'bg-blue-100 border-l-4 border-blue-500 w-full';
        }

        const status = this._quizService.getVariableStatus(variable);
        switch (status) {
            case 'completed':
                return 'bg-green-200 w-full';
            case 'in-progress':
                return 'bg-blue-50/30 w-full';
            default:
                return 'bg-white text-gray-300 w-full';
        }
    }

    /**
     * Get the icon class based on variable status
     * @param variable - Variable to get icon class for
     * @returns string of CSS classes
     */
    getVariableIconClass(variable: any): string {
        const status = this._quizService.getVariableStatus(variable);
        switch (status) {
            case 'completed':
                return 'text-green-500';
            case 'in-progress':
                return 'text-blue-500';
            default:
                return 'text-gray-400';
        }
    }

    /**
     * Get the appropriate icon for variable status
     * @param variable - Variable to get icon for
     * @returns string representing Material icon name
     */
    getVariableStatusIcon(variable: any): string {
        const status = this._quizService.getVariableStatus(variable);
        switch (status) {
            case 'completed':
                return 'check_circle';
            case 'in-progress':
                return 'pending';
            default:
                return 'radio_button_unchecked';
        }
    }

    /**
     * Get text color class based on variable status
     * @param variable - Variable to get text class for
     * @returns string of CSS classes
     */
    getVariableTextClass(variable: any): string {
        if (variable._id === this.quiz.currentVariable._id) {
            return 'text-blue-700 font-medium';
        }

        const status = this._quizService.getVariableStatus(variable);
        switch (status) {
            case 'completed':
                return 'text-green-700 font-medium';
            case 'in-progress':
                return 'text-blue-700';
            default:
                return 'text-gray-300';
        }
    }

    /**
     * Check if dimension is currently active in the quiz flow
     * @param dimension - Dimension to check
     * @returns boolean indicating active state
     */
    isCurrentDimension(dimension: Variable): boolean {
        if (!this.quiz?.currentVariable) return false;
        return dimension.children.some(
            (variable) => variable._id === this.quiz.currentVariable._id
        );
    }

    /**
     * Check if variable is currently active in the quiz flow
     * @param variable - Variable to check
     * @returns boolean indicating active state
     */
    isCurrentVariable(variable: any): boolean {
        return this.quiz?.currentVariable?._id === variable.id;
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
        return this._quizService.calculateDimensionProgress(dimension);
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
                height: '700px',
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

        if (
            this.isImportanceSection() &&
            this.quiz.currentVariable._id === variable._id
        ) {
            return 'bg-blue-100 border-l-4 border-blue-500 w-full';
        }

        if (this.hasCompletedImportance(variable)) {
            return 'bg-green-200 w-full';
        }

        return 'bg-white text-gray-300 w-full';
    }
}
