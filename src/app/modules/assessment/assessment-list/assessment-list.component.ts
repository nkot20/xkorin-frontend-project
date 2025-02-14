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
        // this.loadMockAssessments();
        this.loadAssessments('679917d59a6df9f8e491f65e');
    }

    // loadMockAssessments() {
    //     this.stateSubject.next({ ...this.stateSubject.value, loading: true });

    //     // Simuler un délai de chargement de 1 seconde
    //     of(mockAssessments)
    //         .pipe(delay(1000))
    //         .subscribe((data) => {
    //             this.stateSubject.next({
    //                 loading: false,
    //                 data: data,
    //                 error: null,
    //             });
    //         });
    // }

    // Quand l'API sera prête, décommenter cette méthode
    loadAssessments(usagerId: string) {
        // Indique le début du chargement
        this.stateSubject.next({ ...this.stateSubject.value, loading: true });

        this.examService
            .getPersonExam(usagerId)
            .pipe(
                map((data: any[]) => {
                    return data.map((item) => {
                        return {
                            id: item.exam._id,
                            date: item.exam.createdAt, // Vous pouvez formater la date ici si nécessaire
                            objective: item.exam.aim,
                            institution: item.institution.name,
                            program: item.program.name,
                            // Exemple de logique pour définir status et progress (adaptable selon vos règles métier)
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
                    this.stateSubject.next({
                        loading: false,
                        data: assessments,
                        error: null,
                    });
                },
                error: (error) => {
                    console.error('Error loading assessments:', error);
                    // Récupérer le message d'erreur fourni par le service, sinon utiliser un message par défaut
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
