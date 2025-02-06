import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExamService } from 'app/core/exam/exam.service';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { BehaviorSubject, delay, Observable, of } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EmptyAssessmentComponent } from '../empty-assessment/empty-assessment.component';
import { InitiateAssessmentComponent } from '../initiate-assessment/initiate-assessment.component';
import { MatDialog } from '@angular/material/dialog';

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
        // Simuler un chargement avec les données mockées
        this.loadMockAssessments();
    }

    loadMockAssessments() {
        this.stateSubject.next({ ...this.stateSubject.value, loading: true });

        // Simuler un délai de chargement de 1 seconde
        of(mockAssessments)
            .pipe(delay(1000))
            .subscribe((data) => {
                this.stateSubject.next({
                    loading: false,
                    data: data,
                    error: null,
                });
            });
    }

    // Quand l'API sera prête, décommenter cette méthode
    // loadAssessments(personId: string) {
    //   this.stateSubject.next({ ...this.stateSubject.value, loading: true });
    //   this.examService.getPersonExam(personId).subscribe({
    //     next: (data) => {
    //       this.stateSubject.next({
    //         loading: false,
    //         data: data,
    //         error: null
    //       });
    //     },
    //     error: (error) => {
    //       console.error('Error loading assessments:', error);
    //       this.stateSubject.next({
    //         loading: false,
    //         data: [],
    //         error: 'Failed to load assessments. Please try again later.'
    //       });
    //     }
    //   });
    // }

    startAssessment(assessment: Assessment) {
        this.router.navigate(['/assessment/quiz', assessment.id]);
    }

    continueAssessment(assessment: Assessment) {
        this.router.navigate(['/assessment/quiz', assessment.id]);
    }

    viewDetails(assessment: Assessment) {
        this.router.navigate(['/assessment/details', assessment.id]);
    }

    // Method to initiate assessment
    initiateAssessment(): void {
        const dialogRef = this.dialog.open(InitiateAssessmentComponent, {
            width: '600px',
            panelClass: 'custom-dialog-container',
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                // Navigation ou logique après confirmation
                console.log('Starting assessment...');
            }
        });
    }
}
