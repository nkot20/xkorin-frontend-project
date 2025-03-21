import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExamService } from 'app/core/exam/exam.service';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { BehaviorSubject, delay, map, Observable, of } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EmptyAssessmentComponent } from '../empty-assessment/empty-assessment.component';
import { InitiateAssessmentComponent } from '../initiate-assessment/initiate-assessment.component';
import { MatDialog } from '@angular/material/dialog';
import { AssessmentJourneyModalComponent } from '../assessment-journey-modal/assessment-journey-modal.component';
import { BreadcrumbComponent } from 'app/layout/common/breadcrumb/breadcrumb.component';
import { ProgramService } from 'app/core/program/program.service';

export interface Assessment {
    id: string;
    date: string;
    objective: string;
    institution: string;
    program: string;
    programId: string;
    amount: number;
    status: 'todo' | 'in_progress' | 'completed';
    progress: number;
}

export const mockAssessments: Assessment[] = [
    {
        id: '1',
        date: '2025-01-17',
        objective: 'Financing',
        institution: 'APME',
        program: 'TPE Support',
        programId: 'TPE Support',
        amount: 0,
        status: 'todo',
        progress: 0,
    },
    {
        id: '2',
        date: '2025-01-17',
        objective: 'Financing',
        institution: 'APME',
        program: 'TPE Support',
        programId: 'TPE Support',
        amount: 0,
        status: 'completed',
        progress: 100,
    },
    {
        id: '3',
        date: '2025-01-17',
        objective: 'Financing',
        institution: 'APME',
        program: 'TPE Support',
        programId: 'TPE Support',
        amount: 0,
        status: 'in_progress',
        progress: 65,
    },
];

interface AssessmentState {
    loading: boolean;
    data: Assessment[];
    error: string | null;
}

@Component({
    selector: 'app-assessment-list',
    standalone: true,
    imports: [
        CommonModule,
        MatTableModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        BreadcrumbComponent,
    ],
    templateUrl: './assessment-list.component.html',
    styleUrls: ['./assessment-list.component.scss'],
})
export class AssessmentListComponent {
    private stateSubject = new BehaviorSubject<AssessmentState>({
        loading: false,
        data: [],
        error: null,
    });

    state$: Observable<AssessmentState> = this.stateSubject.asObservable();

    constructor(
        private examService: ExamService,
        private router: Router,
        private dialog: MatDialog,
        private programService: ProgramService
    ) {}

    ngOnInit() {
        // change with the dynamic usager id
        this.loadAssessments('679917d59a6df9f8e491f65e');
    }

    /**
     * Loads assessments for a given user based on their ID
     * @param usagerId The ID of the user whose assessments are to be loaded
     */
    loadAssessments(usagerId: string) {
        this.stateSubject.next({ ...this.stateSubject.value, loading: true });

        this.examService
            .getPersonExam(usagerId)
            .pipe(
                map((data: any[]) => {
                    return data.map((item) => {
                        return {
                            id: item.exam._id,
                            date: item.exam.createdAt,
                            objective: item.exam.aim,
                            institution: item.institution.name,
                            program: item.program.name,
                            programId: item.exam.programId,
                            amount: item.exam.amount,
                            status: item.exam.status,
                            progress: item.exam.audited ? 100 : 0,
                        } as Assessment;
                    });
                })
            )
            .subscribe({
                next: (assessments: Assessment[]) => {
                    this.stateSubject.next({
                        loading: false,
                        data: assessments,
                        error: null,
                    });
                },
                error: (error) => {
                    console.error('Error loading assessments:', error);
                    const errorMessage =
                        error?.error?.message ||
                        'Failed to load assessments. Please try again later.';
                    this.stateSubject.next({
                        loading: false,
                        data: [],
                        error: errorMessage,
                    });
                },
            });
    }

    startAssessment(assessment: Assessment) {
        // Stocker l'ID du programme dans le ProgramService
        this.programService.setCurrentProgramId(assessment.programId);
        this.router.navigate(['/assessment/quiz', assessment.id]);
    }

    /**
     * Continue une évaluation existante
     * @param assessment L'évaluation à continuer
     */
    continueAssessment(assessment: Assessment) {
        // Sauvegarder les informations de l'examen dans le localStorage
        localStorage.setItem(
            'currentExam',
            JSON.stringify({
                _id: assessment.id,
                programId: assessment.programId,
                aim: assessment.objective,
                amount: assessment.amount,
                audited: assessment.progress === 100,
                status: assessment.status,
            })
        );

        // Stocker l'ID du programme dans le ProgramService
        this.programService.setCurrentProgramId(assessment.programId);
        // Rediriger vers la page du quiz avec le bon chemin
        this.router.navigate(['/assessment/quiz', assessment.id]);
    }

    viewDetails(assessment: Assessment) {
        this.router.navigate(['/assessment/details', assessment.id]);
    }

    /**
     * Opens a dialog to initiate an assessment process
     * The dialog will allow the user to confirm the start of the assessment
     */
    initiateAssessment(): void {
        // Open the dialog to initiate the assessment
        // const dialogRef = this.dialog.open(InitiateAssessmentComponent, {
        //     width: '600px', // Set dialog width
        //     panelClass: 'custom-dialog-container', // Apply custom styles to the dialog container
        // });
        // Subscribe to the dialog's closure event
        // dialogRef.afterClosed().subscribe((result) => {
        //     if (result) {
        //         // Logic after the dialog is closed and the assessment is confirmed to start
        //         console.log('Starting assessment...');
        //     }
        // });
    }
}
