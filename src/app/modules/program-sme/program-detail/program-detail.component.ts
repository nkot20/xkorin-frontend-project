import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import {
    Program,
    ProgramDetails,
} from 'app/core/program-sme/program-sme.types';
import { ProgramSmeService } from 'app/core/program-sme/program-sme.service';
import { ApplicationFormComponent } from '../application-form/application-form.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
    selector: 'app-program-detail',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatButtonModule, RouterModule],
    templateUrl: './program-detail.component.html',
    styleUrls: ['./program-detail.component.scss'],
})
export class ProgramDetailComponent implements OnInit, OnDestroy {
    programDetails: ProgramDetails | null = null;
    isLoading = false;
    error: string | null = null;
    activeTab = 0;
    currentProgram: Program | null = null;
    expandedPhases: Set<number> = new Set([0]); // First phase expanded by default

    // Variables for display in the template
    program: any = {};
    private subscription: Subscription = new Subscription();

    constructor(
        private router: Router,
        private route: ActivatedRoute,
        private programService: ProgramSmeService,
        private dialog: MatDialog
    ) {}

    ngOnInit(): void {
        // Subscribe to state changes
        this.subscription.add(
            this.programService.programState$.subscribe((state) => {
                this.programDetails = state.programDetails;
                this.isLoading = state.detailsLoading;
                this.error = state.error;

                // Prepare data for display
                if (this.programDetails) {
                    this.setupProgramData();
                    // Reset expanded phases when program changes
                    this.expandedPhases = new Set([0]);
                }
            })
        );

        // Retrieve the program ID from the URL and load the details
        this.subscription.add(
            this.route.params.subscribe((params) => {
                const programId = params['id'];
                console.log('ID reçu dans le détail:', programId);
                if (programId) {
                    this.isLoading = true; // Mark as loading
                    this.programService.getProgramDetails(programId);
                }
            })
        );
    }

    ngOnDestroy(): void {
        // Unsubscribe to avoid memory leaks
        this.subscription.unsubscribe();
    }

    // Configure the program data for display
    private setupProgramData(): void {
        if (!this.programDetails) return;

        // Data configuration for the template
        this.program = {
            title: this.programDetails.program.name,
            openingDate: this.formatDate(this.programDetails.program.startDate),
            closingDate: this.formatDate(this.programDetails.program.endDate),
            financing: this.programDetails.program.amount,
            maxParticipants: this.programDetails.program.numberOfParticipants,
            duration: this.calculateDuration(
                this.programDetails.program.startDate,
                this.programDetails.program.endDate
            ),
            managers: {
                coordinator:
                    this.programDetails.program.coordinatorName ||
                    'Non spécifié',
                projectManager: 'Non spécifié',
            },
        };
    }

    goBack(): void {
        this.router.navigate(['/program/list']);
    }

    applyNow(): void {
        // To be implemented for application logic
    }

    // Helper pour formater la date
    formatDate(dateString: string): string {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }

    // Helper to calculate the duration between two dates in months
    calculateDuration(startDate: string, endDate: string): string {
        if (!startDate || !endDate) return '';

        const start = new Date(startDate);
        const end = new Date(endDate);

        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffMonths = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));

        return `${diffMonths} ${diffMonths > 1 ? 'Months' : 'Month'}`;
    }

    // activity sector
    getActivitySector() {
        return this.programDetails.eligibilityCriteria.find(
            (item: any) => item.standardFieldId?.name === "Secteur d'activité"
        );
    }

    openCandidatureModal(program: Program): void {
        this.currentProgram = program;

        const dialogRef = this.dialog.open(ApplicationFormComponent, {
            width: '800px',
            maxHeight: '90vh',
            data: {
                program: program,
                programDetails: this.programDetails,
            },
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (result === 'success') {
                if (this.programDetails?.program._id) {
                    this.programService.getProgramDetails(
                        this.programDetails.program._id
                    );
                } else {
                    this.programService.getOpenPrograms();
                }
            }
        });
    }

    // Format criteria description with specific requirements
    formatCriteriaDescription(criteria: any): string {
        const baseName = criteria.name || '';
        const description = criteria.description || '';

        // Check if it has specific accepted values
        const acceptedValues = this.getAcceptedValues(criteria);

        if (acceptedValues && acceptedValues.length > 0) {
            const valuesList = acceptedValues.join(', ');
            return `Sought value: <span class="text-xkorin-blue font-medium">${valuesList}</span>`;
        }

        // For text fields and others - convert common French terms to English
        if (
            baseName.toLowerCase().includes('nom') ||
            baseName.toLowerCase().includes('entreprise') ||
            baseName.toLowerCase().includes('name') ||
            baseName.toLowerCase().includes('company')
        ) {
            return 'The legal name of your company must be provided.';
        }

        // Convert description from French to English if needed
        const englishDescription = this.translateToEnglish(description);
        return (
            englishDescription ||
            'This information is required for eligibility.'
        );
    }

    // Simple translation helper for common French terms
    private translateToEnglish(text: string): string {
        if (!text) return '';

        const translations: { [key: string]: string } = {
            "Secteur principal dans lequel l'entreprise opère":
                'Main sector in which the company operates',
            "Secteur principal d'activité": 'Main business sector',
            "Nom légal de l'entreprise": 'Legal name of the company',
            "Nom légal de l'entreprise tel qu'enregistré officiellement":
                'Legal name of the company as officially registered',
        };

        return translations[text] || text;
    }

    // Format assessment criteria description
    formatAssessmentCriteria(description: string): string {
        if (!description) return 'Assessment criterion';

        // Translation map for common assessment criteria
        const assessmentTranslations: { [key: string]: string } = {
            'Viabilité économique et financière':
                'Economic and financial viability',
            'Impact social et environnemental':
                'Social and environmental impact',
            'Innovation et créativité': 'Innovation and creativity',
            'Faisabilité technique': 'Technical feasibility',
            'Capacité de gestion': 'Management capacity',
            'Potentiel de croissance': 'Growth potential',
            'Expérience du porteur': 'Applicant experience',
            'Qualité du business plan': 'Business plan quality',
        };

        return assessmentTranslations[description] || description;
    }

    // Get accepted values for criteria with validation rules
    private getAcceptedValues(criteria: any): string[] | null {
        if (criteria.standardFieldId?.type !== 'SELECT') {
            return null;
        }

        // Look for IN_LIST validation rule
        const inListRule = criteria.validationRules?.find(
            (rule: any) => rule.type === 'IN_LIST'
        );

        if (inListRule && inListRule.values?.length > 0) {
            return inListRule.values;
        }

        return null;
    }

    // Toggle phase expansion
    togglePhase(phaseIndex: number): void {
        if (this.expandedPhases.has(phaseIndex)) {
            this.expandedPhases.delete(phaseIndex);
        } else {
            this.expandedPhases.add(phaseIndex);
        }
    }

    // Check if phase is expanded
    isPhaseExpanded(phaseIndex: number): boolean {
        return this.expandedPhases.has(phaseIndex);
    }
}
