import { Injectable } from '@angular/core';
import { BehaviorSubject, filter, Observable, switchMap, tap } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { Quiz, Question, Imprint, Variable, Child } from './quiz.types';
import { Option } from '../option/option.types';
import { ImprintService } from '../imprint/imprint.service';
import { AssessmentJourneyModalComponent } from 'app/modules/assessment/assessment-journey-modal/assessment-journey-modal.component';
import { AssessmentCongratulationsModalComponent } from 'app/modules/assessment/assessment-congratulations-modal/assessment-congratulations-modal.component';
import { ProgramService } from '../program/program.service';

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

    private _evaluationOptions: Option[] = [
        { _id: '1', label: 'Extremely bad', value: 1 },
        { _id: '2', label: 'Very bad', value: 2 },
        { _id: '3', label: 'Bad', value: 3 },
        { _id: '4', label: 'Neither good nor bad', value: 4 },
        { _id: '5', label: 'I don’t know', value: 5 },
        { _id: '6', label: 'I’m not concerned', value: 6 },
        { _id: '7', label: 'Good', value: 7 },
        { _id: '8', label: 'Very good', value: 8 },
        { _id: '9', label: 'Outstanding', value: 9 },
    ];

    private _importanceOptions: Option[] = [
        { _id: '1', label: 'Absolutely unhelpful', value: 1 },
        { _id: '2', label: 'Not at all important', value: 2 },
        { _id: '3', label: 'Not important', value: 3 },
        { _id: '4', label: 'Neutral', value: 4 },
        { _id: '5', label: 'Important', value: 5 },
        { _id: '6', label: 'Very important', value: 6 },
        { _id: '7', label: 'Extremely important', value: 7 },
    ];

    /**
     * Récupère les options en fonction du `weighting` de la question actuelle
     */
    getOptionsByWeighting(weighting: boolean): Option[] {
        return weighting ? this._importanceOptions : this._evaluationOptions;
    }

    /**
     * Constructor for QuizService
     * @param _imprintService - Service for managing imprints
     * @param _dialog - Material dialog service for modal management
     */
    constructor(
        private _imprintService: ImprintService,
        private _dialog: MatDialog,
        private programService: ProgramService
    ) {}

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
                tap((id) => console.log('Current Program ID:', id)),
                filter((id) => !!id), // Vérifie que l'ID est valide
                switchMap((id) => this._imprintService.getImprintsProgram(id)),
                tap((imprints: any[]) => {
                    if (imprints?.length) {
                        // Trier les imprints par imprintId.number
                        const sortedImprints = imprints.sort(
                            (a, b) => a.imprintId.number - b.imprintId.number
                        );
                        console.log('Sorted Imprints:', sortedImprints);
                        const firstImprint = sortedImprints[0];

                        const quiz: Quiz = {
                            currentImprint: null, // Temporaire, remplacé par loadImprint
                            currentVariable: null,
                            currentChild: null,
                            currentQuestionIndex: 0,
                            allImprints: sortedImprints,
                        };

                        // Charger le premier imprint avec la fonction loadImprint
                        this.loadImprint(quiz, firstImprint, true);
                    }
                })
            )
            .subscribe();
    }

    /**
     * Charge un imprint et met à jour le quiz
     * @param quiz - État actuel du quiz
     * @param imprint - L'empreinte à charger
     * @param isFirstImprint - Si c'est le premier imprint (permet de gérer différemment l'initialisation)
     */
    private loadImprint(
        quiz: any,
        imprint: any,
        isFirstImprint: boolean
    ): void {
        console.log('Loading imprint:', imprint);
        //  Utilisation de cast pour accéder à imprintId._id si elle existe, sinon on prend imprint._id
        const imprintIdParam = (imprint as any).imprintId
            ? (imprint as any).imprintId._id
            : imprint._id;
        this._imprintService
            .getImprintsWithVariables(
                '66a4f56afdf0aad5017efe61',
                imprintIdParam
            )
            .subscribe((data: any) => {
                // Assurer que la première dimension est toujours expand
                const formattedVariables = data.variables.map(
                    (item: any, index) => ({
                        _id: item.variable._id,
                        name: item.variable.name,
                        label: item.variable.label,
                        isAddedByCompany: item.variable.isAddedByCompany,
                        dafaultWeight: item.variable.dafaultWeight,
                        isFactor: item.variable.isFactor,
                        imprintId: item.variable.imprintId,
                        children: item.children,
                        progress: 0,
                        isExpanded: index === 0, // Expand la première dimension
                    })
                );

                quiz.currentImprint = {
                    ...imprint,
                    progress: 0,
                    status: 'in-progress',
                    isExpanded: true,
                    variables: formattedVariables,
                };

                quiz.currentVariable = formattedVariables[0];
                quiz.currentChild = formattedVariables[0]?.children[0];
                quiz.currentQuestionIndex = 0;

                this._quiz.next(quiz);

                // Afficher le modal du parcours seulement si ce n'est pas le premier imprint
                if (isFirstImprint) {
                    // this.showJourneyModal();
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
     * Navigate to the next question, child, variable or imprint based on current state
     * Updates progress and shows relevant modals
     */
    navigateNext(): void {
        const quiz = this._quiz.getValue();
        if (!quiz || !this.canNavigateNext()) return;
        this.updateProgress(quiz);

        if (
            quiz.currentQuestionIndex <
            quiz.currentChild.questions.length - 1
        ) {
            quiz.currentQuestionIndex++;
            this._quiz.next(quiz);
            return;
        }

        const currentChildIndex = quiz.currentVariable.children.findIndex(
            (c) => c._id === quiz.currentChild._id
        );

        if (currentChildIndex < quiz.currentVariable.children.length - 1) {
            quiz.currentChild =
                quiz.currentVariable.children[currentChildIndex + 1];
            quiz.currentQuestionIndex = 0;
            this._quiz.next(quiz);
            return;
        }

        const currentVarIndex = quiz.currentImprint.variables?.findIndex(
            (v) => v._id === quiz.currentVariable._id
        );

        if (
            currentVarIndex !== undefined &&
            currentVarIndex < quiz.currentImprint.variables!.length - 1
        ) {
            this.showCongratulationsModal(Math.floor(Math.random() * 100));

            // Fermer l'ancienne dimension
            const previousVariable = quiz.currentVariable;
            previousVariable.isExpanded = false; // Ferme la dimension actuelle

            // Passer à la dimension suivante
            quiz.currentVariable =
                quiz.currentImprint.variables![currentVarIndex + 1];

            // Expander la nouvelle dimension
            quiz.currentVariable.isExpanded = true;

            // Sélectionner la première variable de cette nouvelle dimension
            quiz.currentChild = quiz.currentVariable.children[0];

            // Réinitialiser l'index des questions
            quiz.currentQuestionIndex = 0;

            // Mettre à jour l'état du quiz
            this._quiz.next(quiz);

            // show journey modal

            return;
        }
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

        // Calculate child progress
        const answeredQuestions = quiz.currentChild.questions.filter(
            (q) => q.selectedOption
        ).length;
        quiz.currentChild.progress =
            (answeredQuestions / quiz.currentChild.questions.length) * 100;

        // Calculate variable progress
        const childrenProgress = quiz.currentVariable.children.reduce(
            (acc, child) => acc + (child.progress || 0),
            0
        );
        quiz.currentVariable.progress =
            childrenProgress / quiz.currentVariable.children.length;

        // Calculate imprint progress
        if (quiz.currentImprint.variables) {
            const variablesProgress = quiz.currentImprint.variables.reduce(
                (acc, v) => acc + v.progress,
                0
            );
            quiz.currentImprint.progress =
                variablesProgress / quiz.currentImprint.variables.length;
        }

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
}
