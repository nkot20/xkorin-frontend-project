import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { Imprint, Quiz, Variable, Child } from 'app/core/quiz/quiz.types';
import { Option } from 'app/core/option/option.types';
import { QuizService } from 'app/core/quiz/quiz.service';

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
export class AssessmentQuizComponent implements OnInit {
    quiz!: Quiz;
    imprints: Imprint[] = [];
    options: Option[] = [];
    selectedOption: any = null;

    assessmentInfo = {
        business: 'Tech Sarl',
        objective: 'Financing',
        institution: 'APME',
        program: 'TPE Support',
    };

    constructor(
        private _quizService: QuizService,
        private _snackBar: MatSnackBar
    ) {}

    ngOnInit(): void {
        this._quizService.quiz$.subscribe((quiz) => {
            if (quiz) {
                this.quiz = quiz;
                // Update imprints handling based on new structure
            }
        });

        this._quizService.options$.subscribe((options) => {
            if (options?.length) {
                this.options = options;
            }
        });

        this._quizService.initializeQuiz('someExamId');
    }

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

    getTextClass(imprint: Imprint): string {
        switch (imprint.status) {
            case 'completed':
                return 'text-green-500';
            case 'in-progress':
                return 'text-blue-900';
            default:
                return 'text-gray-500';
        }
    }

    showChildInfo(child: Child): void {
        if (!child) return;

        this._snackBar.open(child.name, 'Close', {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['info-snackbar'],
        });
    }

    toggleImprint(imprint: Imprint): void {
        if (imprint.status !== 'not-started') {
            imprint.isExpanded = !imprint.isExpanded;
        }
    }

    selectOption(option: Option): void {
        const currentQuestion = this.getCurrentQuestion();
        if (currentQuestion && this.quiz?.currentImprint) {
            this._quizService.selectAnswer(currentQuestion, option);
        }
    }

    isOptionSelected(option: Option): boolean {
        return this.getCurrentQuestion()?.selectedOption?._id === option._id;
    }

    getCurrentQuestion() {
        return this.quiz?.currentChild?.questions[
            this.quiz?.currentQuestionIndex || 0
        ];
    }

    getTotalQuestions(): number {
        return this.quiz?.currentChild?.questions?.length || 0;
    }

    previousQuestion(): void {
        this._quizService.navigatePrevious();
    }

    nextQuestion(): void {
        this._quizService.navigateNext();
    }

    canNavigateNext(): boolean {
        return this._quizService.canNavigateNext();
    }

    getProgressBarWidth(): string {
        return `${this.quiz?.currentImprint?.progress || 0}%`;
    }

    getCurrentVariableAndChild(): { variable: string; child: string } {
        return {
            variable: this.quiz?.currentVariable?.name || '',
            child: this.quiz?.currentChild?.name || '',
        };
    }

    getImprintIcon(imprint: Imprint): string {
        return imprint.status === 'completed' ? 'check_circle' : 'schedule';
    }

    showChildScore(child: Child): string {
        return `${child.score}/${child.maxScore}`;
    }

    isScoreCompleted(child: Child): boolean {
        return child.score === child.maxScore?.toString();
    }
}
