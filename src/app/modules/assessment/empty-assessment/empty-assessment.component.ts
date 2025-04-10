import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { InitiateAssessmentComponent } from '../initiate-assessment/initiate-assessment.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ProjectService } from 'app/modules/admin/dashboards/project/project.service';
import { ProjetsService } from 'app/core/projects/project.service';

// Interface for the assessment step information
export interface AssessmentStep {
    id: number;
    title: string;
    description: string;
    icon: string;
}

@Component({
    selector: 'app-empty-assessment',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatDialogModule,
    ],
    templateUrl: './empty-assessment.component.html',
    styleUrls: ['./empty-assessment.component.scss'],
})
export class EmptyAssessmentComponent {
    // Assessment steps data
    assessmentSteps: AssessmentStep[] = [
        {
            id: 1,
            title: 'Tailored Assessment',
            description: 'Based on your unique characteristics',
            icon: 'description',
        },
        {
            id: 2,
            title: 'Access to financing',
            description: 'Improved credibility with resource provider',
            icon: 'account_balance',
        },
        {
            id: 3,
            title: 'Adapted Programs',
            description: 'Personalized support and guidance',
            icon: 'trending_up',
        },
    ];

    constructor(
        private dialog: MatDialog,
        private projetService: ProjetsService
    ) {}

    // Method to initiate assessment
    initiateAssessment(): void {
        const dialogRef = this.dialog.open(InitiateAssessmentComponent, {
            width: '600px',
            panelClass: 'custom-dialog-container',
        });

        dialogRef.afterClosed().subscribe((result) => {});
    }

    openProjetModal(): void {
        this.projetService.openProjetCreationModal().subscribe((result) => {
            if (result) {
                console.log('Projet créé:', result);
                // Traiter les données du projet
            }
        });
    }
}
