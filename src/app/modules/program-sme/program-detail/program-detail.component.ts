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
import { CriteriaTabData, CriteriaTabComponent } from 'app/modules/shared/criteria-tab';

@Component({
    selector: 'app-program-detail',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatButtonModule, RouterModule, CriteriaTabComponent],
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
    criteriaData: CriteriaTabData | null = null;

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
                    this.setupCriteriaData();
                    // Reset expanded phases when program changes
                    this.expandedPhases = new Set([0]);
                }
            })
        );

        // Retrieve the program ID from the URL and load the details
        this.subscription.add(
            this.route.params.subscribe((params) => {
                const programId = params['id'];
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
                    'Not specified',
                projectManager: 'Not specified',
            },
        };
    }

    // Setup criteria data for the shared component
    private setupCriteriaData(): void {
        if (!this.programDetails) {
            this.criteriaData = null;
            return;
        }

        this.criteriaData = {
            eligibilityCriteria: this.programDetails.eligibilityCriteria || [],
            assessmentCriteria: this.programDetails.assessmentCriteria || []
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
