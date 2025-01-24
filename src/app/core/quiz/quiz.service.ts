import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Quiz, Question, Imprint, Variable, Child } from './quiz.types';
import { Option } from '../option/option.types';

@Injectable({
    providedIn: 'root',
})
export class QuizService {
    private _quiz = new BehaviorSubject<Quiz | null>(null);
    private _options = new BehaviorSubject<Option[]>([
        { _id: '1', label: 'Absolutely unhelpful', value: 1 },
        { _id: '2', label: 'Unnecessary', value: 2 },
        { _id: '3', label: 'Not at all important', value: 3 },
        { _id: '4', label: 'Not important', value: 4 },
        { _id: '5', label: 'Neutral', value: 5 },
        { _id: '6', label: 'Important', value: 6 },
        { _id: '7', label: 'Very important', value: 7 },
        { _id: '8', label: 'Extremely important', value: 8 },
    ]);

    constructor() {}

    get quiz$(): Observable<Quiz | null> {
        return this._quiz.asObservable();
    }

    get options$(): Observable<Option[]> {
        return this._options.asObservable();
    }

    initializeQuiz(examId: string): void {
        // Mock data simulation with multiple variables and children
        const mockImprints = [
            {
                _id: 'imp1',
                name: 'Entrepreneurial Imprint',
                number: 1,
                color: '#324894',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                progress: 0,
                status: 'not-started',
                isExpanded: true,
            },
            {
                _id: 'imp2',
                name: 'Innovation Imprint',
                number: 2,
                color: '#009C58',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                progress: 0,
                status: 'not-started',
                isExpanded: false,
            },
        ];

        const mockVariables = [
            {
                _id: 'var1',
                name: 'Business Strategy',
                isAddedByCompany: false,
                dafaultWeight: 1,
                isFactor: false,
                children: ['child1', 'child2'],
                imprintId: 'imp1',
                createdAt: new Date().toISOString(),
                progress: 0,
            },
            {
                _id: 'var2',
                name: 'Financial Management',
                isAddedByCompany: false,
                dafaultWeight: 1,
                isFactor: false,
                children: ['child3', 'child4'],
                imprintId: 'imp1',
                createdAt: new Date().toISOString(),
                progress: 0,
            },
        ];

        const mockChildren = [
            {
                _id: 'child1',
                name: 'Strategic Planning',
                isFactor: false,
                questions: [
                    {
                        _id: 'q1',
                        type: 'multiple',
                        weighting: true,
                        label: 'How often do you review and update your business plan?',
                        selectedOption: null,
                    },
                    {
                        _id: 'q2',
                        type: 'multiple',
                        weighting: true,
                        label: 'How important is market research in your strategic planning?',
                        selectedOption: null,
                    },
                ],
                score: '0',
                maxScore: 2,
            },
            {
                _id: 'child2',
                name: 'Market Analysis',
                isFactor: false,
                questions: [
                    {
                        _id: 'q3',
                        type: 'multiple',
                        weighting: true,
                        label: 'How frequently do you analyze your competitors?',
                        selectedOption: null,
                    },
                    {
                        _id: 'q4',
                        type: 'multiple',
                        weighting: true,
                        label: 'Rate the importance of customer feedback in your decision-making',
                        selectedOption: null,
                    },
                ],
                score: '0',
                maxScore: 2,
            },
            {
                _id: 'child3',
                name: 'Budget Management',
                isFactor: false,
                questions: [
                    {
                        _id: 'q5',
                        type: 'multiple',
                        weighting: true,
                        label: 'How regularly do you review your budget?',
                        selectedOption: null,
                    },
                    {
                        _id: 'q6',
                        type: 'multiple',
                        weighting: true,
                        label: 'Rate the importance of cash flow management',
                        selectedOption: null,
                    },
                ],
                score: '0',
                maxScore: 2,
            },
            {
                _id: 'child4',
                name: 'Financial Planning',
                isFactor: false,
                questions: [
                    {
                        _id: 'q7',
                        type: 'multiple',
                        weighting: true,
                        label: 'How often do you update your financial forecasts?',
                        selectedOption: null,
                    },
                    {
                        _id: 'q8',
                        type: 'multiple',
                        weighting: true,
                        label: 'Rate the importance of profitability analysis',
                        selectedOption: null,
                    },
                ],
                score: '0',
                maxScore: 2,
            },
        ];

        const quiz: Quiz = {
            currentImprint: {
                _id: 'imp1',
                name: 'Entrepreneurial Imprint',
                number: 1,
                color: '#324894',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                progress: 0,
                status: 'not-started',
                isExpanded: true,
            },
            currentVariable: {
                _id: 'var1',
                name: 'Business Strategy',
                isAddedByCompany: false,
                dafaultWeight: 1,
                isFactor: false,
                children: ['child1', 'child2', 'child3'],
                imprintId: 'imp1',
                createdAt: new Date().toISOString(),
                progress: 0,
            },
            currentChild: {
                _id: 'child1',
                name: 'Business Planning',
                isFactor: false,
                questions: [
                    {
                        _id: 'q1',
                        type: 'multiple',
                        weighting: true,
                        label: 'How often do you review and update your business plan?',
                        selectedOption: null,
                    },
                    {
                        _id: 'q2',
                        type: 'multiple',
                        weighting: true,
                        label: 'How important is market research in your strategic planning?',
                        selectedOption: null,
                    },
                    {
                        _id: 'q3',
                        type: 'multiple',
                        weighting: true,
                        label: 'Rate the importance of financial forecasting in your business decisions',
                        selectedOption: null,
                    },
                    {
                        _id: 'q4',
                        type: 'multiple',
                        weighting: true,
                        label: 'How frequently do you analyze your competitors?',
                        selectedOption: null,
                    },
                ],
                score: '0',
                maxScore: 4,
            },
            currentQuestionIndex: 0,
        };

        this._quiz.next(quiz);
    }

    selectAnswer(question: Question, option: Option): void {
        const quiz = this._quiz.getValue();
        if (!quiz) return;

        question.selectedOption = option;

        // Update child score
        if (quiz.currentChild) {
            const answeredQuestions = quiz.currentChild.questions.filter(
                (q) => q.selectedOption
            ).length;
            quiz.currentChild.score = String(answeredQuestions);
        }

        this.updateProgress(quiz);
        this._quiz.next(quiz);
    }

    canNavigateNext(): boolean {
        const quiz = this._quiz.getValue();
        if (!quiz?.currentChild) return false;

        const currentQuestion =
            quiz.currentChild.questions[quiz.currentQuestionIndex];
        return !!currentQuestion?.selectedOption;
    }

    navigateNext(): boolean {
        const quiz = this._quiz.getValue();
        if (!quiz?.currentChild || !this.canNavigateNext()) return false;

        if (
            quiz.currentQuestionIndex <
            quiz.currentChild.questions.length - 1
        ) {
            quiz.currentQuestionIndex++;
            this._quiz.next(quiz);
            return true;
        }

        return false; // Implement logic for next child/variable/imprint
    }

    navigatePrevious(): boolean {
        const quiz = this._quiz.getValue();
        if (!quiz?.currentChild || quiz.currentQuestionIndex <= 0) return false;

        quiz.currentQuestionIndex--;
        this._quiz.next(quiz);
        return true;
    }

    private updateProgress(quiz: Quiz): void {
        if (!quiz.currentImprint || !quiz.currentChild) return;

        const progress = this.calculateProgress(quiz.currentImprint);
        quiz.currentImprint.progress = progress;
        quiz.currentImprint.status = this.getStatus(progress);
    }

    private getStatus(
        progress: number
    ): 'completed' | 'in-progress' | 'not-started' {
        if (progress === 100) return 'completed';
        if (progress > 0) return 'in-progress';
        return 'not-started';
    }

    calculateProgress(imprint: Imprint): number {
        if (!this._quiz.getValue()?.currentChild) return 0;

        const currentChild = this._quiz.getValue()?.currentChild;
        const answeredQuestions =
            currentChild?.questions.filter((q) => q.selectedOption).length || 0;
        const totalQuestions = currentChild?.questions.length || 0;

        return totalQuestions > 0
            ? Math.round((answeredQuestions / totalQuestions) * 100)
            : 0;
    }
}
