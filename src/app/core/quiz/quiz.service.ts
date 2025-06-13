/* The `QuizService` class in TypeScript manages quiz initialization, state management, navigation,
answer selection, progress calculation, UI visualization, and modal display for an Angular
application. */
import { Injectable } from '@angular/core';
import {
    BehaviorSubject,
    filter,
    map,
    Observable,
    ReplaySubject,
    switchMap,
    tap,
    throwError,
} from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { Quiz, Question, Imprint, Variable, Child } from './quiz.types';
import { Option } from '../option/option.types';
import { ImprintService } from '../imprint/imprint.service';
import { AssessmentJourneyModalComponent } from 'app/modules/assessment/assessment-journey-modal/assessment-journey-modal.component';
import { AssessmentCongratulationsModalComponent } from 'app/modules/assessment/assessment-congratulations-modal/assessment-congratulations-modal.component';
import { ProgramService } from '../program/program.service';
import { OptionService } from '../option/option.service';
import { ExamService } from '../exam/exam.service';
import { AnswerService } from '../answer/answer.service';
import { AuthService } from '../auth/auth.service';
import { UserService } from '../user/user.service';

@Injectable({
    providedIn: 'root',
})
export class QuizService {
    /**
     * ----------------------
     * Core Quiz Management
     * ----------------------
     * Contains core initialization and state management functions
     */
    private _quiz = new BehaviorSubject<Quiz | null>(null);

    private _importanceOptions: Option[] = [];
    private _evaluationOptions: Option[] = [];

    // getter userId
    get currentUserId(): string {
        return this.authService.userId;
    }

    private profileId: string;
    private profileIdReady$ = new ReplaySubject<string>(1);

    /**
     * Constructor for QuizService
     * @param _imprintService - Service for managing imprints
     * @param _dialog - Material dialog service for modal management
     */
    constructor(
        private _imprintService: ImprintService,
        private _dialog: MatDialog,
        private _optionService: OptionService,
        private examService: ExamService,
        private answerService: AnswerService,
        private authService: AuthService,
        private userService: UserService
    ) {
        // Initialize options
        this._optionService.getOptions().subscribe();

        this._optionService.optionsImportant$.subscribe((options) => {
            this._importanceOptions = options;
        });

        this._optionService.optionsNotImportant$.subscribe((options) => {
            this._evaluationOptions = options;
        });

        // get profileID
        this.initProfileId();
    }

    private initProfileId(): void {
        if (!this.currentUserId) {
            return;
        }

        this.userService.getMe(this.currentUserId).subscribe({
            next: (response) => {
                const profils = response.usager.profil_id;
                if (Array.isArray(profils) && profils.length > 0) {
                    this.profileId = profils[0]._id;
                    this.profileIdReady$.next(this.profileId);
                } else {
                    this.profileIdReady$.next(profils);
                }
            },
        });
    }

    /** use to call profile id on the service */
    getProfileIdSync(): string | null {
        return this.profileId;
    }

    /**
     * Retrieves options based on the `weighting` of the current question.
     * @param weighting - true for importance questions, false for value questions.
     * @returns A list of options sorted by value.
     */

    getOptionsByWeighting(weighting: boolean): Option[] {
        const options = weighting
            ? this._importanceOptions
            : this._evaluationOptions;
        return options.sort((a, b) => a.value - b.value);
    }

    /**
     * Observable getter for quiz state
     * @returns Observable of current quiz state
     */
    get quiz$(): Observable<Quiz | null> {
        return this._quiz.asObservable();
    }

    /**
     * clear exam
     */
    private clearExamState(): void {
        this._quiz.next(null); // Réinitialize quiz only
    }

    /**
     * Initialize the quiz with the first imprint and its questions
     * @param examId - ID of the current exam
     */
    initializeQuiz(examId: string): void {
        this.clearExamState();
        this._imprintService
            .getImprints()
            .pipe(
                tap((imprints: any[]) => {
                    if (imprints?.length) {
                        // sort imprints by imprint.number
                        const sortedImprints = imprints.sort(
                            (a, b) => a.number - b.number
                        );
                        const firstImprint = sortedImprints[0];

                        const quiz: Quiz = {
                            currentImprint: null,
                            currentVariable: null,
                            currentChild: null,
                            currentQuestionIndex: 0,
                            allImprints: sortedImprints,
                        };

                        // load the first imprint with loadImprint function
                        this.loadImprint(quiz, firstImprint, true);
                    }
                })
            )
            .subscribe();
    }

    /**
     * Loads an imprint and updates the quiz.
     * @param quiz - The current state of the quiz.
     * @param imprint - The imprint to load.
     * @param isFirstImprint - Indicates if it's the first imprint (used to handle initialization differently).
     */

    private loadImprint(
        quiz: any,
        imprint: any,
        isFirstImprint: boolean
    ): void {
        this.clearExamState();
        const id = this.getProfileIdSync();
        this._imprintService
            .getImprintsWithVariables(id, imprint._id)
            .subscribe((data: any) => {
                // Ensure that the first dimension is always expanded
                const formattedVariables = data.variables.map(
                    (item: any, index) => {
                        // Extract importance questions from children
                        const importanceQuestions: Question[] = [];
                        item.children.forEach((child: any) => {
                            const importanceQs = child.questions.filter(
                                (q: Question) => q.weighting
                            );
                            importanceQuestions.push(...importanceQs);
                        });

                        return {
                            _id: item.variable._id,
                            name: item.variable.name,
                            label: item.variable.label,
                            isAddedByCompany: item.variable.isAddedByCompany,
                            dafaultWeight: item.variable.dafaultWeight,
                            isFactor: item.variable.isFactor,
                            imprintId: item.variable.imprintId,
                            children: item.children.map((child: any) => ({
                                ...child,
                                questions: child.questions.filter(
                                    (q: Question) => !q.weighting
                                ),
                                progress: 0,
                                finished: false,
                            })),
                            importanceQuestions,
                            importanceProgress: 0,
                            progress: 0,
                            status: 'not-started' as const,
                            isExpanded: index === 0,
                        };
                    }
                );

                // Preserve the previous imprint's status and progress
                const previousImprint = quiz.currentImprint;
                if (previousImprint) {
                    const imprintIndex = quiz.allImprints.findIndex(
                        (imp: any) => imp._id === previousImprint._id
                    );
                    if (imprintIndex !== -1) {
                        quiz.allImprints[imprintIndex] = {
                            ...previousImprint,
                            status:
                                previousImprint.progress === 100
                                    ? 'completed'
                                    : 'in-progress',
                        };
                    }
                }

                quiz.currentImprint = {
                    ...imprint,
                    progress: 0,
                    status: 'in-progress' as const,
                    isExpanded: true,
                    variables: formattedVariables,
                };

                quiz.currentVariable = formattedVariables[0];
                // If importance questions exist, start with them
                if (quiz.currentVariable.importanceQuestions?.length > 0) {
                    quiz.currentChild = {
                        _id: 'importance_section',
                        name: 'Importance',
                        label: 'Importance Questions',
                        questions: quiz.currentVariable.importanceQuestions,
                        progress: 0,
                        isAddedByCompany: false,
                        dafaultWeight: 0,
                        definition: '',
                        isFactor: false,
                        children: [],
                        finished: false,
                    };
                } else {
                    quiz.currentChild = formattedVariables[0]?.children[0];
                }
                quiz.currentQuestionIndex = 0;

                this._quiz.next(quiz);

                if (isFirstImprint) {
                    this.showJourneyModal();
                }
            });
    }

    /**
     * Update the quiz state with new data
     * @param quiz - Updated quiz state
     */
    updateQuiz(quiz: Quiz): void {
        this._quiz.next(quiz);
    }

    /**
     * ----------------------
     * Navigation Functions
     * ----------------------
     * Handles quiz navigation and state transitions between questions, variables and imprints
     */

    /**
     * Navigate to the next question, child, variable or imprint based on the current state.
     * Before navigating, the current answer is saved via AnswerService.
     * The quiz continues if and only if an answer is selected.
     */
    navigateNext(): void {
        const quiz = this._quiz.getValue();
        if (!quiz || !this.canNavigateNext()) return;

        // Fetch current question
        const currentQuestion =
            quiz.currentChild.questions[quiz.currentQuestionIndex];

        if (currentQuestion && currentQuestion.selectedOption) {
            const storedExam = localStorage.getItem('currentExam');
            const examId = storedExam ? JSON.parse(storedExam)._id : null;

            // check if it is the last imprint question
            const isLastImprintQuestion =
                quiz.currentVariable &&
                quiz.currentImprint.variables &&
                quiz.currentVariable._id ===
                    quiz.currentImprint.variables[
                        quiz.currentImprint.variables.length - 1
                    ]._id &&
                quiz.currentChild.questions.length - 1 ===
                    quiz.currentQuestionIndex;

            // Build the payload to submit answer
            const answerPayload = {
                questionId: currentQuestion._id,
                optionId: currentQuestion.selectedOption._id,
                examId: examId,
                lastImprintQuestion: isLastImprintQuestion,
            };

            // call the service to save the answer
            this.answerService.saveAnswer(answerPayload).subscribe(
                () => {
                    this.proceedToNextQuestion(quiz);
                },
                (error) => {
                    // if the error is 409 (Conflict), the answer alwys exist, we can continue
                    if (error.status === 409) {
                        console.log(
                            'Réponse déjà enregistrée, continuation...'
                        );
                        this.proceedToNextQuestion(quiz);
                    } else {
                        console.error(
                            'Erreur lors de la sauvegarde de la réponse:',
                            error
                        );
                    }
                }
            );
        }
    }

    /**
     * Proceeds to navigate to the next question
     * @param quiz - Current state of the quiz
     */
    private proceedToNextQuestion(quiz: Quiz): void {
        this.updateProgress(quiz);

        if (
            quiz.currentChild.questions[quiz.currentQuestionIndex]
                .selectedOption
        ) {
            let nextUnansweredFound = false;

            // Look for the next unanswered question in the current section
            for (
                let i = quiz.currentQuestionIndex + 1;
                i < quiz.currentChild.questions.length;
                i++
            ) {
                if (!quiz.currentChild.questions[i].selectedOption) {
                    quiz.currentQuestionIndex = i;
                    nextUnansweredFound = true;
                    break;
                }
            }

            if (!nextUnansweredFound) {
                if (quiz.currentChild._id === 'importance_section') {
                    const firstEvalChild = quiz.currentVariable.children[0];
                    quiz.currentChild = firstEvalChild;
                    quiz.currentQuestionIndex =
                        this.findFirstUnansweredQuestionIndex(firstEvalChild);
                    this._quiz.next(quiz);
                    return;
                }

                const currentChildIndex =
                    quiz.currentVariable.children.findIndex(
                        (c) => c._id === quiz.currentChild._id
                    );

                for (
                    let i = currentChildIndex + 1;
                    i < quiz.currentVariable.children.length;
                    i++
                ) {
                    const nextChild = quiz.currentVariable.children[i];
                    if (!nextChild.finished) {
                        quiz.currentChild = nextChild;
                        quiz.currentQuestionIndex =
                            this.findFirstUnansweredQuestionIndex(nextChild);
                        nextUnansweredFound = true;
                        break;
                    }
                }

                if (!nextUnansweredFound) {
                    const currentVarIndex =
                        quiz.currentImprint.variables.findIndex(
                            (v) => v._id === quiz.currentVariable._id
                        );
                    if (quiz.currentVariable) {
                        quiz.currentVariable.isExpanded = false;
                    }

                    let nextIncompleteVarFound = false;
                    for (
                        let i = currentVarIndex + 1;
                        i < quiz.currentImprint.variables.length;
                        i++
                    ) {
                        const nextVar = quiz.currentImprint.variables[i];
                        if (this.hasIncompleteChildren([nextVar])) {
                            this.showCongratulationsModal(
                                Math.floor(Math.random() * 100)
                            );
                            quiz.currentVariable = nextVar;
                            nextVar.isExpanded = true;

                            if (
                                nextVar.importanceQuestions?.length > 0 &&
                                !this.areAllQuestionsAnswered(
                                    nextVar.importanceQuestions
                                )
                            ) {
                                quiz.currentChild = {
                                    _id: 'importance_section',
                                    name: 'Importance',
                                    label: 'Importance Questions',
                                    questions: nextVar.importanceQuestions,
                                    progress: 0,
                                    isAddedByCompany: false,
                                    dafaultWeight: 0,
                                    definition: '',
                                    isFactor: false,
                                    children: [],
                                };
                            } else {
                                const firstIncompleteChild =
                                    nextVar.children.find(
                                        (child) => !child.finished
                                    );
                                quiz.currentChild = firstIncompleteChild;
                            }

                            quiz.currentQuestionIndex =
                                this.findFirstUnansweredQuestionIndex(
                                    quiz.currentChild
                                );
                            nextIncompleteVarFound = true;
                            break;
                        }
                    }

                    if (!nextIncompleteVarFound) {
                        this.updateProgress(quiz);

                        if (Math.round(quiz.currentImprint.progress) === 100) {
                            quiz.currentImprint.status = 'completed';

                            this._quiz.next({ ...quiz });

                            this.showJourneyModal();

                            this.navigateToNextImprint(quiz);
                            return;
                        }
                    }
                }
            }
        }

        this._quiz.next(quiz);
    }

    /**
     * Navigate to the next incomplete variable
     */
    private navigateToNextIncompleteVariable(quiz: Quiz): void {
        const currentVarIndex = quiz.currentImprint.variables.findIndex(
            (v) => v._id === quiz.currentVariable._id
        );

        // Look for the next variable with unanswered questions
        for (
            let i = currentVarIndex + 1;
            i < quiz.currentImprint.variables.length;
            i++
        ) {
            const nextVar = quiz.currentImprint.variables[i];

            // First check the importance questions
            if (
                nextVar.importanceQuestions?.length > 0 &&
                !this.areAllQuestionsAnswered(nextVar.importanceQuestions)
            ) {
                this.showCongratulationsModal(Math.floor(Math.random() * 100));
                quiz.currentVariable = nextVar;
                quiz.currentChild = {
                    _id: 'importance_section',
                    name: 'Importance',
                    label: 'Importance Questions',
                    questions: nextVar.importanceQuestions,
                    progress: 0,
                    isAddedByCompany: false,
                    dafaultWeight: 0,
                    definition: '',
                    isFactor: false,
                    children: [],
                };
                quiz.currentQuestionIndex =
                    this.findFirstUnansweredQuestionIndex(quiz.currentChild);
                return;
            }

            // Then check the evaluation questions
            for (const child of nextVar.children) {
                if (!this.areAllQuestionsAnswered(child.questions)) {
                    this.showCongratulationsModal(
                        Math.floor(Math.random() * 100)
                    );
                    quiz.currentVariable = nextVar;
                    quiz.currentChild = child;
                    quiz.currentQuestionIndex =
                        this.findFirstUnansweredQuestionIndex(child);
                    return;
                }
            }
        }

        // If no incomplete variable is found, move to the next imprint
        this.showJourneyModal();
        this.navigateToNextImprint(quiz);
    }

    /**
     * Navigate to the previous question if possible
     * @returns boolean indicating if navigation was successful
     */
    navigatePrevious(): boolean {
        const quiz = this._quiz.getValue();
        if (!quiz?.currentChild || quiz.currentQuestionIndex <= 0) return false;

        quiz.currentQuestionIndex--;
        this._quiz.next(quiz);
        return true;
    }

    /**
     * Check if navigation to next question is possible
     * @returns boolean indicating if next navigation is allowed
     */
    canNavigateNext(): boolean {
        const quiz = this._quiz.getValue();
        if (!quiz?.currentChild) return false;

        const currentQuestion =
            quiz.currentChild.questions[quiz.currentQuestionIndex];
        return !!currentQuestion?.selectedOption;
    }

    /**
     * Navigate to the next imprint in the sequence
     * @param quiz - Current quiz state
     */
    private navigateToNextImprint(quiz: any): void {
        const currentImprintIndex = quiz.allImprints.findIndex(
            (imp) => imp._id === quiz.currentImprint._id
        );

        if (currentImprintIndex < quiz.allImprints.length - 1) {
            const nextImprint = quiz.allImprints[currentImprintIndex + 1];

            // Charger le nouvel imprint avec la fonction factorisée
            this.loadImprint(quiz, nextImprint, false);
        }
    }

    /**
     * ----------------------
     * Answer & Progress Management
     * ----------------------
     * Manages answer selection and progress calculation across all levels
     */

    /**
     * Record the selected answer for a question and update progress
     * @param question - Current question
     * @param option - Selected option
     */
    selectAnswer(question: Question, option: Option): void {
        const quiz = this._quiz.getValue();
        if (!quiz) return;

        question.selectedOption = option;
        // for continue exam
        question.finished = true;
        // this.updateProgress(quiz);
        this._quiz.next(quiz);
    }

    /**
     * Update progress percentages at all levels (child, variable, imprint)
     * @param quiz - Current quiz state
     */
    private updateProgress(quiz: Quiz): void {
        if (!quiz.currentChild || !quiz.currentVariable || !quiz.currentImprint)
            return;

        // 1. Child progression (unified with 'finished')
        const totalChildQuestions = quiz.currentChild.questions.length;
        const answeredChildQuestions = quiz.currentChild.questions.filter(
            (q) => q.finished
        ).length;
        quiz.currentChild.progress =
            totalChildQuestions > 0
                ? (answeredChildQuestions / totalChildQuestions) * 100
                : 0;

        // 2. Importance handling (continuous/standard compatibility)
        if (quiz.currentChild._id === 'importance_section') {
            quiz.currentVariable.importanceProgress =
                quiz.currentChild.progress;
        }

        // 3. Unified variable calculation
        quiz.currentVariable.progress = this.calculateVariableProgress(
            quiz.currentVariable
        );

        // 4. Imprint calculation (existing method but with verification)
        if (quiz.currentImprint.variables?.length) {
            const variablesProgress = quiz.currentImprint.variables
                .map((v) => v.progress)
                .reduce((sum, progress) => sum + progress, 0);

            quiz.currentImprint.progress =
                variablesProgress / quiz.currentImprint.variables.length;
        }

        // 5. Status update (original logic preserved)
        quiz.currentImprint.status = this.getStatus(
            quiz.currentImprint.progress
        );
    }

    private calculateVariableProgress(variable: Variable): number {
        // Combine importance + evaluation with 'finished'
        const importanceDone = (variable.importanceQuestions || []).filter(
            (q) => q.finished
        ).length;
        const evaluationDone = variable.children.reduce(
            (sum, child) =>
                sum + child.questions.filter((q) => q.finished).length,
            0
        );

        const total =
            (variable.importanceQuestions?.length || 0) +
            variable.children.reduce(
                (sum, child) => sum + child.questions.length,
                0
            );

        return total > 0
            ? ((importanceDone + evaluationDone) / total) * 100
            : 0;
    }

    /**
     * Determine the status based on progress percentage
     * @param progress - Current progress percentage
     * @returns Status string
     */
    private getStatus(
        progress: number
    ): 'completed' | 'in-progress' | 'not-started' {
        if (progress === 100) return 'completed';
        if (progress > 0) return 'in-progress';
        return 'not-started';
    }

    /**
     * ----------------------
     * Variable & Dimension Management
     * ----------------------
     * Handles all variable and dimension related operations and status updates
     */

    /**
     * Update variable status based on progress
     * @param variable - Variable to update status for
     */
    updateVariableStatus(variable: Variable): void {
        // Ensure progress exists
        if (variable.progress === undefined || variable.progress === null) {
            variable.progress = 0;
        }

        // Update status based on progress
        if (variable.progress === 100) {
            variable.status = 'completed';
        } else if (variable.progress > 0) {
            variable.status = 'in-progress';
        } else {
            variable.status = 'not-started';
        }

        // If this is a dimension, check children progress
        if (variable.children && variable.children.length > 0) {
            const totalProgress = variable.children.reduce(
                (acc, child) => acc + (child.progress || 0),
                0
            );
            const averageProgress = totalProgress / variable.children.length;

            // Update dimension progress based on children
            variable.progress = Math.round(averageProgress);

            // Update dimension status
            if (variable.progress === 100) {
                variable.status = 'completed';
            } else if (variable.progress > 0) {
                variable.status = 'in-progress';
            }
        }
    }

    /**
     * Get the current status of a variable
     * @param variable - Variable to check
     * @returns Current status of the variable
     */
    getVariableStatus(
        variable: any
    ): 'not-started' | 'in-progress' | 'completed' {
        return this.getStatus(variable.progress || 0);
    }

    /**
     * Calculate the progress percentage for a dimension
     * @param dimension - Dimension to calculate progress for
     * @returns Progress percentage
     */
    calculateDimensionProgress(dimension: Variable): number {
        if (!dimension.children?.length) return 0;
        const totalProgress = dimension.children.reduce(
            (acc, variable) => acc + (variable.progress || 0),
            0
        );
        return Math.round(totalProgress / dimension.children.length);
    }

    /**
     * Get the current status of a dimension
     * @param dimension - Dimension to check
     * @returns Current status of the dimension
     */
    getDimensionStatus(
        dimension: Variable
    ): 'not-started' | 'in-progress' | 'completed' {
        // Checks if at least one importance question has an answer
        const hasImportanceAnswer = dimension.importanceQuestions?.some(
            (q) => q.selectedOption
        );
        if (hasImportanceAnswer) {
            return dimension.progress === 100 ? 'completed' : 'in-progress';
        }
        return this.getStatus(this.calculateDimensionProgress(dimension));
    }

    /**
     * ----------------------
     * UI Management
     * ----------------------
     * Manages UI-related functions including classes and toggle operations
     */

    /**
     * Get the appropriate CSS class for imprint status visualization
     * @param imprint - Current imprint
     * @returns CSS class string
     */
    getImprintClass(imprint: Imprint): string {
        switch (imprint.status) {
            case 'completed':
                return 'bg-[#F1FFF8]';
            case 'in-progress':
                return 'bg-blue-50';
            default:
                return 'bg-gray-100';
        }
    }

    /**
     * Get the appropriate CSS class for variable status visualization
     * @param variable - Current variable
     * @returns CSS class string
     */
    getVariableClass(variable: Variable): string {
        switch (variable.status) {
            case 'completed':
                return 'bg-[#F1FFF8]';
            case 'in-progress':
                return 'bg-blue-50';
            default:
                return 'bg-gray-100';
        }
    }

    /**
     * Get the appropriate icon based on imprint status
     * @param imprint - Current imprint
     * @returns Icon name string
     */
    getImprintIcon(imprint: Imprint): string {
        return imprint.status === 'completed' ? 'check_circle' : 'schedule';
    }

    /**
     * Toggle the expanded state of an imprint section
     * @param imprint - Imprint to toggle
     */
    toggleImprint(imprint: Imprint): void {
        if (imprint.status !== 'not-started') {
            imprint.isExpanded = !imprint.isExpanded;
            const quiz = this._quiz.getValue();
            if (quiz) this._quiz.next(quiz);
        }
    }

    /**
     * Toggle the expanded state of a dimension
     * @param dimension - Dimension to toggle
     */
    toggleDimension(dimension: Variable): void {
        const quiz = this._quiz.getValue();
        if (!quiz) return;

        const status = this.getDimensionStatus(dimension);
        if (status === 'in-progress' || status === 'completed') {
            dimension.isExpanded = !dimension.isExpanded;
            this._quiz.next(quiz);
        }
    }

    /**
     * ----------------------
     * Modal Management
     * ----------------------
     * Handles the display and management of modal dialogs
     */

    /**
     * Display the journey modal showing the assessment path
     */
    private showJourneyModal(): void {
        this._dialog.open(AssessmentJourneyModalComponent, {
            width: '1050px',
            height: '700px',
            disableClose: true,
        });
    }

    /**
     * Display congratulations modal with achieved score
     * @param score - Score achieved for the completed section
     */
    private showCongratulationsModal(score: number): void {
        this._dialog.open(AssessmentCongratulationsModalComponent, {
            width: '500px',
            data: { score },
        });
    }

    // -------------------------------------------------------------------------------------------------------------------
    /**
     * ----------------------
     * Continue Exam
     * ----------------------
     *
     */

    /**
     * Initialize the quiz for continuing an existing evaluation
     * @param examId - ID of the exam to continue
     */
    initializeContinueQuiz(examId: string): void {
        const storedExam = localStorage.getItem('currentExam');
        if (!storedExam) {
            this.clearExamState();
            this.initializeQuiz(examId);
            return;
        }

        // First, retrieve all imprints
        this._imprintService
            .getImprints()
            .pipe(
                tap((imprints: any[]) => {
                    if (imprints?.length) {
                        // Sort the imprints by number
                        const sortedImprints = imprints.sort(
                            (a, b) => a.number - b.number
                        );

                        // Create the quiz object with all imprints
                        const quiz: Quiz = {
                            currentImprint: null,
                            currentVariable: null,
                            currentChild: null,
                            currentQuestionIndex: 0,
                            allImprints: sortedImprints,
                        };

                        // Update the quiz state
                        this._quiz.next(quiz);

                        // Find the first incomplete imprint
                        this.findFirstIncompleteImprint(examId, sortedImprints);
                    }
                })
            )
            .subscribe();
    }

    private loadContinuedImprint(
        quiz: Quiz,
        imprint: any,
        formattedVariables: Variable[],
        isFirstImprint: boolean
    ): void {
        const firstIncomplete =
            this.findFirstIncompleteSection(formattedVariables);

        if (firstIncomplete) {
            // Collapse all dimensions except the current one
            formattedVariables.forEach((v) => {
                v.isExpanded = v._id === firstIncomplete.variable._id;
            });

            // Update the quiz state
            quiz.currentImprint = {
                ...imprint,
                variables: formattedVariables,
                progress: this.calculateImprintProgress(formattedVariables),
                status: 'in-progress',
                isExpanded: true,
            };

            quiz.currentVariable = firstIncomplete.variable;
            quiz.currentChild = firstIncomplete.child;
            quiz.currentQuestionIndex = this.findFirstUnansweredQuestionIndex(
                firstIncomplete.child
            );

            this._quiz.next(quiz);

            if (isFirstImprint) this.showJourneyModal();
        } else {
            // Logic for moving to the next imprint...
        }
    }

    /**
     * Finds and loads the next incomplete imprint
     */
    private findFirstIncompleteImprint(examId: string, imprints: any[]): void {
        // Recursive function to check each imprint in order
        const checkNextImprint = (index: number) => {
            if (index >= imprints.length) {
                // All imprints have been checked, start with the first one
                this.loadImprint(this._quiz.getValue(), imprints[0], true);
                return;
            }

            const currentImprint = imprints[index];
            const imprintId = currentImprint._id;
            // profile id
            const id = this.getProfileIdSync();

            // Check if this imprint is complete or not
            this._imprintService
                .continueEvaluation(imprintId, id, examId)
                .subscribe(
                    (response) => {
                        const formattedVariables =
                            this.formatVariablesForContinuation(
                                response.variables
                            );
                        const isImprintComplete =
                            !this.hasIncompleteChildren(formattedVariables);

                        if (isImprintComplete) {
                            // This imprint is complete, move to the next one
                            checkNextImprint(index + 1);
                        } else {
                            // This imprint is not complete, load it
                            const quiz = this._quiz.getValue();
                            this.loadContinuedImprint(
                                quiz,
                                currentImprint,
                                formattedVariables,
                                false
                            );
                        }
                    },
                    (error) => {
                        console.error(
                            'Error while checking the imprint',
                            error
                        );
                        checkNextImprint(index + 1);
                    }
                );
        };

        // Start checking from the first imprint
        checkNextImprint(0);
    }

    /**
     * Finds the first unfinished section, regardless of its position
     */
    private findFirstIncompleteSection(variables: Variable[]): {
        variable: Variable;
        child: Child;
    } {
        for (const variable of variables) {
            // First, check the importance questions
            if (variable.importanceQuestions?.length > 0) {
                const firstUnansweredImportance =
                    variable.importanceQuestions.find((q) => !q.finished);
                if (firstUnansweredImportance) {
                    return {
                        variable: variable,
                        child: {
                            _id: 'importance_section',
                            name: 'Importance',
                            label: 'Importance Questions',
                            questions: variable.importanceQuestions,
                            progress: variable.importanceProgress || 0,
                            isAddedByCompany: false,
                            dafaultWeight: 0,
                            definition: '',
                            isFactor: false,
                            children: [],
                            finished: false,
                        },
                    };
                }
            }

            // Then, check the evaluation sections
            for (const child of variable.children) {
                if (!child.finished) {
                    return { variable, child };
                }
            }
        }

        return null;
    }

    /**
     * // Calculate the progress of an imprint based on completed sections
     */
    private calculateImprintProgress(variables: Variable[]): number {
        if (variables.length === 0) return 0;

        // Sum the progress of all variables
        const totalProgress = variables.reduce(
            (acc, variable) => acc + (variable.progress || 0),
            0
        );

        // Calculate average progress
        return totalProgress / variables.length;
    }

    /**
     * Vérifie si les variables ont des enfants incomplets en se basant uniquement sur le paramètre 'finished'
     */
    private hasIncompleteChildren(variables: Variable[]): boolean {
        return variables.some(
            (variable) =>
                variable.children.some((child) => !child.finished) ||
                (variable.importanceQuestions?.length > 0 &&
                    variable.importanceQuestions.some((q) => !q.finished))
        );
    }

    /**
     * Vérifie si toutes les questions ont été répondues
     */
    private areAllQuestionsAnswered(questions: Question[]): boolean {
        if (!questions || questions.length === 0) return true;
        return questions.every((q) => q.selectedOption);
    }

    /**
     * Formats variables for continuation, taking existing answers into account.
     */
    private formatVariablesForContinuation(variables: any[]): Variable[] {
        return variables.map((item) => {
            // Extract importance questions with their actual state
            const importanceQuestions: Question[] = [];
            item.children.forEach((child: any) => {
                const importanceQs = child.questions
                    .filter((q: Question) => q.weighting)
                    .map((q) => ({
                        ...q,
                        finished: q.finished || !!q.selectedOption,
                    }));
                importanceQuestions.push(...importanceQs);
            });

            // Process children with consistent verification
            const formattedChildren = item.children.map((child: any) => {
                const questions = child.questions
                    .filter((q: Question) => !q.weighting)
                    .map((q) => ({
                        ...q,
                        finished: q.finished || !!q.selectedOption,
                    }));

                const hasNoQuestions =
                    questions.length === 0 &&
                    !child.questions.some((q: Question) => q.weighting);
                const finishedCount = questions.filter(
                    (q) => q.finished
                ).length;

                return {
                    ...child,
                    questions,
                    progress: hasNoQuestions
                        ? 100
                        : questions.length > 0
                        ? (finishedCount / questions.length) * 100
                        : 100,
                    finished:
                        hasNoQuestions || finishedCount === questions.length,
                    hasNoQuestions,
                };
            });

            // Unified calculations with reliable data - excluding empty children
            const nonEmptyChildren = formattedChildren.filter(
                (child) => !child.hasNoQuestions
            );
            const totalImportance = importanceQuestions.length;
            const doneImportance = importanceQuestions.filter(
                (q) => q.finished
            ).length;

            const totalEvaluation = nonEmptyChildren.reduce(
                (sum, c) => sum + c.questions.length,
                0
            );
            const doneEvaluation = nonEmptyChildren.reduce(
                (sum, c) => sum + c.questions.filter((q) => q.finished).length,
                0
            );

            // Final calculation with edge case handling
            const total = totalImportance + totalEvaluation;
            const progress =
                total > 0
                    ? ((doneImportance + doneEvaluation) / total) * 100
                    : 100;

            return {
                _id: item.variable._id,
                name: item.variable.name,
                label: item.variable.label,
                isAddedByCompany: item.variable.isAddedByCompany,
                dafaultWeight: item.variable.dafaultWeight,
                isFactor: item.variable.isFactor,
                imprintId: item.variable.imprintId,
                children: formattedChildren,
                importanceQuestions,
                importanceProgress:
                    totalImportance > 0
                        ? (doneImportance / totalImportance) * 100
                        : 0,
                progress: progress,
                status:
                    progress === 100
                        ? 'completed'
                        : progress > 0
                        ? 'in-progress'
                        : 'not-started',
                isExpanded: false,
            };
        });
    }

    /**
     * Find index of the first question without rsponse
     */
    private findFirstUnansweredQuestionIndex(child: Child): number {
        // Check if the child is the importance section and has questions
        if (child._id === 'importance_section' && child.questions) {
            const index = child.questions.findIndex((q) => !q.finished);
            return index >= 0 ? index : 0;
        }
        // For evaluation children
        const index = child.questions.findIndex((q) => !q.finished);
        return index >= 0 ? index : 0;
    }
}
