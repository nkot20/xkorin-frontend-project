/* The `QuizService` class in TypeScript manages quiz initialization, state management, navigation,
answer selection, progress calculation, UI visualization, and modal display for an Angular
application. */
import { Injectable } from '@angular/core';
import { BehaviorSubject, filter, Observable, switchMap, tap } from 'rxjs';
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

    /**
     * Constructor for QuizService
     * @param _imprintService - Service for managing imprints
     * @param _dialog - Material dialog service for modal management
     */
    constructor(
        private _imprintService: ImprintService,
        private _dialog: MatDialog,
        private programService: ProgramService,
        private _optionService: OptionService,
        private examService: ExamService,
        private answerService: AnswerService
    ) {
        // Initialiser les options
        this._optionService.getOptions().subscribe();

        this._optionService.optionsImportant$.subscribe((options) => {
            this._importanceOptions = options;
        });

        this._optionService.optionsNotImportant$.subscribe((options) => {
            this._evaluationOptions = options;
        });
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
     * Initialize the quiz with the first imprint and its questions
     * @param examId - ID of the current exam
     */
    initializeQuiz(examId: string): void {
        this.programService.currentProgramId$
            .pipe(
                filter((id) => !!id),
                switchMap((id) => this._imprintService.getImprintsProgram(id)),
                tap((imprints: any[]) => {
                    if (imprints?.length) {
                        // sort  imprints by imprintId.number
                        const sortedImprints = imprints.sort(
                            (a, b) => a.imprintId.number - b.imprintId.number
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
        const imprintIdParam = (imprint as any).imprintId
            ? (imprint as any).imprintId._id
            : imprint._id;
        this._imprintService
            .getImprintsWithVariables(
                '66a4f56afdf0aad5017efe61',
                imprintIdParam
            )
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
                            isExpanded: false,
                        };
                    }
                );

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
                        label: "Questions d'importance",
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

        // Récupérer la question actuelle
        const currentQuestion =
            quiz.currentChild.questions[quiz.currentQuestionIndex];

        if (currentQuestion && currentQuestion.selectedOption) {
            const storedExam = localStorage.getItem('currentExam');
            const examId = storedExam ? JSON.parse(storedExam)._id : null;

            // Vérifier si c'est la dernière question de l'empreinte
            const isLastImprintQuestion =
                quiz.currentVariable &&
                quiz.currentImprint.variables &&
                quiz.currentVariable._id ===
                    quiz.currentImprint.variables[
                        quiz.currentImprint.variables.length - 1
                    ]._id &&
                quiz.currentChild.questions.length - 1 ===
                    quiz.currentQuestionIndex;

            // Construire le payload pour la soumission des réponses
            const answerPayload = {
                questionId: currentQuestion._id,
                optionId: currentQuestion.selectedOption._id,
                examId: examId,
                lastImprintQuestion: isLastImprintQuestion,
            };

            // Appeler le service pour sauvegarder la réponse
            this.answerService.saveAnswer(answerPayload).subscribe(
                () => {
                    this.proceedToNextQuestion(quiz);
                },
                (error) => {
                    // Si l'erreur est 409 (Conflict), la réponse existe déjà, on peut continuer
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
     * Procède à la navigation vers la question suivante
     * @param quiz - État actuel du quiz
     */
    private proceedToNextQuestion(quiz: Quiz): void {
        this.updateProgress(quiz);

        // Si la question actuelle a déjà une réponse, passer à la suivante
        if (
            quiz.currentChild.questions[quiz.currentQuestionIndex]
                .selectedOption
        ) {
            let nextUnansweredFound = false;

            // Chercher la prochaine question sans réponse dans la section actuelle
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

            // Si aucune question sans réponse n'est trouvée dans la section actuelle
            if (!nextUnansweredFound) {
                // Si on est dans la section d'importance
                if (quiz.currentChild._id === 'importance_section') {
                    // Passer aux questions d'évaluation
                    const firstEvalChild = quiz.currentVariable.children[0];
                    quiz.currentChild = firstEvalChild;
                    quiz.currentQuestionIndex =
                        this.findFirstUnansweredQuestionIndex(firstEvalChild);
                    this._quiz.next(quiz);
                    return;
                }

                // Chercher la prochaine section non terminée dans la variable actuelle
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

                // Si aucune section non terminée n'est trouvée dans la variable actuelle
                if (!nextUnansweredFound) {
                    // Chercher la prochaine variable avec des sections non terminées
                    const currentVarIndex =
                        quiz.currentImprint.variables.findIndex(
                            (v) => v._id === quiz.currentVariable._id
                        );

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

                            // Vérifier d'abord les questions d'importance
                            if (
                                nextVar.importanceQuestions?.length > 0 &&
                                !this.areAllQuestionsAnswered(
                                    nextVar.importanceQuestions
                                )
                            ) {
                                quiz.currentChild = {
                                    _id: 'importance_section',
                                    name: 'Importance',
                                    label: "Questions d'importance",
                                    questions: nextVar.importanceQuestions,
                                    progress: 0,
                                    isAddedByCompany: false,
                                    dafaultWeight: 0,
                                    definition: '',
                                    isFactor: false,
                                    children: [],
                                };
                            } else {
                                // Sinon, prendre la première section non terminée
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

                    // Ne passer à l'imprint suivant que si toutes les variables sont complétées
                    if (
                        !nextIncompleteVarFound &&
                        !this.hasIncompleteChildren(
                            quiz.currentImprint.variables
                        )
                    ) {
                        this.showJourneyModal();
                        this.navigateToNextImprint(quiz);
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

        // Chercher la prochaine variable avec des questions non répondues
        for (
            let i = currentVarIndex + 1;
            i < quiz.currentImprint.variables.length;
            i++
        ) {
            const nextVar = quiz.currentImprint.variables[i];

            // Vérifier d'abord les questions d'importance
            if (
                nextVar.importanceQuestions?.length > 0 &&
                !this.areAllQuestionsAnswered(nextVar.importanceQuestions)
            ) {
                this.showCongratulationsModal(Math.floor(Math.random() * 100));
                quiz.currentVariable = nextVar;
                quiz.currentChild = {
                    _id: 'importance_section',
                    name: 'Importance',
                    label: "Questions d'importance",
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

            // Ensuite vérifier les questions d'évaluation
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

        // Si aucune variable incomplète n'est trouvée, passer à l'empreinte suivante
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
            (imp) => imp.imprintId._id === quiz.currentImprint.imprintId._id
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

        // 1️⃣ Calcul de la progression au niveau du child
        const answeredQuestions = quiz.currentChild.questions.filter(
            (q) => q.selectedOption
        ).length;
        quiz.currentChild.progress =
            (answeredQuestions / quiz.currentChild.questions.length) * 100;
        quiz.currentChild.finished = quiz.currentChild.progress === 100;

        // 2️⃣ Gestion spécifique de la section importance
        if (quiz.currentChild._id === 'importance_section') {
            quiz.currentVariable.importanceProgress =
                quiz.currentChild.progress;
        }

        // 3️⃣ Calcul de la progression pour chaque variable
        quiz.currentImprint.variables.forEach((variable) => {
            // Compter toutes les questions (importance + évaluation)
            const totalQuestions =
                (variable.importanceQuestions?.length || 0) +
                variable.children.reduce(
                    (sum, child) => sum + child.questions.length,
                    0
                );

            // Compter toutes les questions répondues
            const answeredQuestions =
                (variable.importanceQuestions?.filter((q) => q.selectedOption)
                    ?.length || 0) +
                variable.children.reduce(
                    (sum, child) =>
                        sum +
                        child.questions.filter((q) => q.selectedOption).length,
                    0
                );

            // Mettre à jour la progression de la variable
            variable.progress =
                totalQuestions > 0
                    ? (answeredQuestions / totalQuestions) * 100
                    : 0;

            // Mettre à jour le statut de la variable
            variable.status = this.getStatus(variable.progress);

            // Mettre à jour le statut finished des children
            variable.children.forEach((child) => {
                const childAnswered = child.questions.filter(
                    (q) => q.selectedOption
                ).length;
                child.progress = (childAnswered / child.questions.length) * 100;
                child.finished = child.progress === 100;
            });
        });

        // 4️⃣ Calcul de la progression globale de l'empreinte
        const totalImprintQuestions = quiz.currentImprint.variables.reduce(
            (sum, variable) => {
                return (
                    sum +
                    (variable.importanceQuestions?.length || 0) +
                    variable.children.reduce(
                        (childSum, child) => childSum + child.questions.length,
                        0
                    )
                );
            },
            0
        );

        const totalAnsweredQuestions = quiz.currentImprint.variables.reduce(
            (sum, variable) => {
                return (
                    sum +
                    (variable.importanceQuestions?.filter(
                        (q) => q.selectedOption
                    )?.length || 0) +
                    variable.children.reduce(
                        (childSum, child) =>
                            childSum +
                            child.questions.filter((q) => q.selectedOption)
                                .length,
                        0
                    )
                );
            },
            0
        );

        // Mettre à jour la progression de l'empreinte
        quiz.currentImprint.progress =
            totalImprintQuestions > 0
                ? (totalAnsweredQuestions / totalImprintQuestions) * 100
                : 0;

        // 5️⃣ Mise à jour du statut de l'empreinte
        quiz.currentImprint.status = this.getStatus(
            quiz.currentImprint.progress
        );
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
     * Initialize status for all variables in the quiz
     * @param quiz - Current quiz state
     */
    private initializeVariableStatuses(quiz: Quiz): void {
        quiz.currentImprint.variables?.forEach((variable) => {
            this.updateVariableStatus(variable);
        });
    }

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
        // Si c'est la dimension active, retourner 'in-progress'
        const quiz = this._quiz.getValue();
        if (
            quiz &&
            dimension.children.some(
                (variable) => variable._id === quiz.currentVariable._id
            )
        ) {
            return 'in-progress';
        }

        // Sinon, vérifier si toutes les variables sont complétées
        const allCompleted = dimension.children.every(
            (child) => child.finished
        );
        if (allCompleted) {
            return 'completed';
        }

        // Vérifier si au moins une variable a commencé
        const hasStarted = dimension.children.some(
            (child) => child.progress > 0
        );
        return hasStarted ? 'in-progress' : 'not-started';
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

        // Vérifier si c'est la dimension active
        const isActiveDimension = dimension.children.some(
            (variable) => variable._id === quiz.currentVariable._id
        );

        // Si c'est la dimension active ou si elle a un statut completed, permettre le toggle
        if (isActiveDimension || dimension.status === 'completed') {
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
        this.programService.currentProgramId$
            .pipe(
                filter((id) => !!id),
                switchMap((id) => this._imprintService.getImprintsProgram(id)),
                tap((imprints: any[]) => {
                    if (imprints?.length) {
                        const sortedImprints = imprints.sort(
                            (a, b) => a.imprintId.number - b.imprintId.number
                        );

                        const quiz: Quiz = {
                            currentImprint: null,
                            currentVariable: null,
                            currentChild: null,
                            currentQuestionIndex: 0,
                            allImprints: sortedImprints,
                        };

                        // Trouver la première empreinte non terminée
                        this.findAndLoadNextIncompleteImprint(quiz, examId);
                    }
                })
            )
            .subscribe();
    }

    /**
     * Trouve et charge la prochaine empreinte incomplète
     * @param quiz - État actuel du quiz
     * @param examId - ID de l'examen
     */
    private findAndLoadNextIncompleteImprint(quiz: Quiz, examId: string): void {
        const profilId = '66a4f56afdf0aad5017efe61';
        let isProcessing = false;

        // Parcourir les empreintes dans l'ordre
        for (const imprint of quiz.allImprints) {
            if (isProcessing) break;
            console.log("Vérification de l'empreinte:", imprint.imprintId._id);

            // Appeler continueEvaluation pour cette empreinte
            this._imprintService
                .continueEvaluation(imprint.imprintId._id, profilId, examId)
                .subscribe((response) => {
                    if (isProcessing) return;

                    console.log('Réponse de continueEvaluation:', {
                        imprintId: imprint.imprintId._id,
                        profilId,
                        examId,
                        response,
                    });

                    // Formater les variables avec leurs statuts
                    const formattedVariables =
                        this.formatVariablesForContinuation(response.variables);

                    // Calculer la progression totale de l'imprint
                    const totalQuestions = formattedVariables.reduce(
                        (sum, variable) => {
                            // Ajouter les questions d'importance
                            const importanceCount =
                                variable.importanceQuestions?.length || 0;
                            // Ajouter les questions d'évaluation de chaque child
                            const evaluationCount = variable.children.reduce(
                                (childSum, child) =>
                                    childSum + child.questions.length,
                                0
                            );
                            return sum + importanceCount + evaluationCount;
                        },
                        0
                    );

                    const answeredQuestions = formattedVariables.reduce(
                        (sum, variable) => {
                            // Compter les questions d'importance répondues
                            const answeredImportance =
                                variable.importanceQuestions?.filter(
                                    (q) => q.selectedOption
                                ).length || 0;
                            // Compter les questions d'évaluation répondues
                            const answeredEvaluation = variable.children.reduce(
                                (childSum, child) =>
                                    childSum +
                                    child.questions.filter(
                                        (q) => q.selectedOption
                                    ).length,
                                0
                            );
                            return (
                                sum + answeredImportance + answeredEvaluation
                            );
                        },
                        0
                    );

                    const imprintProgress =
                        totalQuestions > 0
                            ? (answeredQuestions / totalQuestions) * 100
                            : 0;

                    // Vérifier si cette empreinte a des enfants incomplets
                    const hasIncomplete =
                        this.hasIncompleteChildren(formattedVariables);
                    console.log('A des enfants incomplets:', hasIncomplete);

                    if (hasIncomplete) {
                        isProcessing = true;
                        console.log(
                            "Chargement de l'empreinte incomplète:",
                            imprint.imprintId._id
                        );

                        // Trouver la première section incomplète
                        const incompleteSection =
                            this.findFirstIncompleteSection(formattedVariables);

                        if (incompleteSection) {
                            console.log('Section incomplète trouvée:', {
                                variable: incompleteSection.variable.name,
                                child: incompleteSection.child.name,
                            });

                            // Mettre à jour l'état du quiz
                            const updatedQuiz: Quiz = {
                                ...quiz,
                                currentImprint: {
                                    ...imprint,
                                    progress: imprintProgress,
                                    status:
                                        imprintProgress === 100
                                            ? ('completed' as const)
                                            : imprintProgress > 0
                                            ? ('in-progress' as const)
                                            : ('not-started' as const),
                                    isExpanded: true,
                                    variables: formattedVariables,
                                },
                                currentVariable: incompleteSection.variable,
                                currentChild: incompleteSection.child,
                                currentQuestionIndex:
                                    this.findFirstUnansweredQuestionIndex(
                                        incompleteSection.child
                                    ),
                                allImprints: quiz.allImprints,
                            };

                            // Mettre à jour le quiz
                            this.updateProgress(updatedQuiz);
                            this._quiz.next(updatedQuiz);
                        }
                    }
                });
        }
    }

    /**
     * Vérifie si les variables ont des enfants incomplets en se basant uniquement sur le paramètre 'finished'
     */
    private hasIncompleteChildren(variables: Variable[]): boolean {
        return variables.some((variable) =>
            variable.children.some((child) => !child.finished)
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
     * Formate les variables pour la continuation en prenant en compte les réponses existantes
     */
    private formatVariablesForContinuation(variables: any[]): Variable[] {
        return variables.map((item: any, index) => {
            // Extraire les questions d'importance
            const importanceQuestions = [];
            item.children.forEach((child: any) => {
                const importanceQs = child.questions.filter(
                    (q: Question) => q.weighting
                );
                importanceQuestions.push(...importanceQs);
            });

            // Calculer la progression des questions d'importance
            const totalImportanceQuestions = importanceQuestions.length;
            const answeredImportanceQuestions = importanceQuestions.filter(
                (q) => q.selectedOption
            ).length;
            const importanceProgress =
                totalImportanceQuestions > 0
                    ? (answeredImportanceQuestions / totalImportanceQuestions) *
                      100
                    : 0;

            // Formater les children en calculant leur progression
            const formattedChildren = item.children.map((child: any) => {
                const evaluationQuestions = child.questions.filter(
                    (q: Question) => !q.weighting
                );

                // Calculer la progression des questions d'évaluation
                const totalQuestions = evaluationQuestions.length;
                const answeredQuestions = evaluationQuestions.filter(
                    (q) => q.selectedOption
                ).length;
                const childProgress =
                    totalQuestions > 0
                        ? (answeredQuestions / totalQuestions) * 100
                        : 0;

                return {
                    ...child,
                    questions: evaluationQuestions,
                    progress: childProgress,
                    finished: childProgress === 100 || child.finished, // Prendre en compte à la fois la progression et le statut finished
                };
            });

            // Calculer la progression globale de la variable
            const totalQuestions =
                formattedChildren.reduce(
                    (sum, child) => sum + child.questions.length,
                    0
                ) + importanceQuestions.length;

            const answeredQuestions =
                formattedChildren.reduce(
                    (sum, child) =>
                        sum +
                        child.questions.filter((q) => q.selectedOption).length,
                    0
                ) + answeredImportanceQuestions;

            const variableProgress =
                totalQuestions > 0
                    ? (answeredQuestions / totalQuestions) * 100
                    : 0;

            // Déterminer le statut en fonction de la progression
            const status =
                variableProgress === 100
                    ? ('completed' as const)
                    : variableProgress > 0
                    ? ('in-progress' as const)
                    : ('not-started' as const);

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
                importanceProgress,
                progress: variableProgress,
                status,
                isExpanded: index === 0 || status === 'in-progress',
            };
        });
    }

    /**
     * Trouve la première section incomplète en se basant sur le paramètre 'finished'
     */
    private findFirstIncompleteSection(variables: Variable[]): {
        variable: Variable;
        child: Child;
    } {
        for (const variable of variables) {
            // Vérifier les children
            for (const child of variable.children) {
                if (!child.finished) {
                    return { variable, child };
                }
            }
        }
        return null;
    }

    /**
     * Trouve l'index de la première question sans réponse
     */
    private findFirstUnansweredQuestionIndex(child: Child): number {
        // Si toutes les questions sont répondues, retourner la dernière question
        if (this.areAllQuestionsAnswered(child.questions)) {
            return child.questions.length - 1;
        }

        // Trouver la première question sans réponse
        const index = child.questions.findIndex((q) => !q.selectedOption);
        return index >= 0 ? index : 0;
    }
}
