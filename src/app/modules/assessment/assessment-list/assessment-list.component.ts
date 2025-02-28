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

export interface Assessment {
    id: string;
    date: string;
    objective: string;
    institution: string;
    program: string;
    status: 'Not Started' | 'In Progress' | 'Completed';
    progress: number;
}

export const mockAssessments: Assessment[] = [
    {
        id: '1',
        date: '2025-01-17',
        objective: 'Financing',
        institution: 'APME',
        program: 'TPE Support',
        status: 'Not Started',
        progress: 0,
    },
    {
        id: '2',
        date: '2025-01-17',
        objective: 'Financing',
        institution: 'APME',
        program: 'TPE Support',
        status: 'Completed',
        progress: 100,
    },
    {
        id: '3',
        date: '2025-01-17',
        objective: 'Financing',
        institution: 'APME',
        program: 'TPE Support',
        status: 'In Progress',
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
        private dialog: MatDialog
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
        // Indicate the start of the loading process
        this.stateSubject.next({ ...this.stateSubject.value, loading: true });

        this.examService
            .getPersonExam(usagerId)
            .pipe(
                map((data: any[]) => {
                    return data.map((item) => {
                        return {
                            id: item.exam._id,
                            date: item.exam.createdAt, // Format the date here if needed
                            objective: item.exam.aim,
                            institution: item.institution.name,
                            program: item.program.name,
                            // Example logic to set status and progress (can be adjusted based on business rules)
                            status: item.exam.audited
                                ? 'Completed'
                                : 'Not Started',
                            progress: item.exam.audited ? 100 : 0,
                        } as Assessment;
                    });
                })
            )
            .subscribe({
                next: (assessments: Assessment[]) => {
                    // Update the state with the loaded assessments and stop loading
                    this.stateSubject.next({
                        loading: false,
                        data: assessments,
                        error: null,
                    });
                },
                error: (error) => {
                    console.error('Error loading assessments:', error);
                    // Retrieve the error message from the service, or use a default message
                    const errorMessage =
                        error?.error?.message ||
                        'Failed to load assessments. Please try again later.';
                    // Update the state with the error and stop loading
                    this.stateSubject.next({
                        loading: false,
                        data: [],
                        error: errorMessage,
                    });
                },
            });
    }

    startAssessment(assessment: Assessment) {
        this.router.navigate(['/assessment/quiz', assessment.id]);
    }

    continueAssessment(assessment: Assessment) {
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
        const dialogRef = this.dialog.open(InitiateAssessmentComponent, {
            width: '600px', // Set dialog width
            panelClass: 'custom-dialog-container', // Apply custom styles to the dialog container
        });

        // Subscribe to the dialog's closure event
        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                // Logic after the dialog is closed and the assessment is confirmed to start
                console.log('Starting assessment...');
            }
        });
    }
}
