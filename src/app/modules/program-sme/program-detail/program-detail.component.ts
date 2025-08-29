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
import {
    CriteriaTabData,
    CriteriaTabComponent,
} from 'app/modules/shared/criteria-tab';
import { PhasesTabComponent } from 'app/modules/shared/phases-tab/phases-tab.component';
import {
    PhasesTabData,
    PhaseView,
} from 'app/modules/shared/phases-tab/phases-tab.types';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-program-detail',
    standalone: true,
    imports: [
        CommonModule,
        MatIconModule,
        MatButtonModule,
        RouterModule,
        CriteriaTabComponent,
        PhasesTabComponent,
        PageErrorComponent,
        MatTooltipModule,
    ],
    templateUrl: './program-detail.component.html',
    styleUrls: ['./program-detail.component.scss'],
})
export class ProgramDetailComponent implements OnInit, OnDestroy {
    programDetails: ProgramDetails | null = null;
    isLoading = false;
    error: string | null = null;
    activeTab = 0;
    currentProgram: Program | null = null;
    criteriaData: CriteriaTabData | null = null;
    program: any = {};
    private subscription: Subscription;

    // MODIFICATION 3: Replace old phase logic with a new property for the transformed data
    phasesData: PhasesTabData | null = null;

    programId: string | null = null;

    constructor(
        private route: ActivatedRoute,
        private programService: ProgramSmeService,
        private router: Router,
        public dialog: MatDialog,
        private readonly _errorHandlingService: ErrorHandlingService
    ) {}

    ngOnInit(): void {
        this.subscription = new Subscription();

        // Subscribe to the service's state to get data updates
        const stateSub = this.programService.programState$.subscribe(
            (state) => {
                this.isLoading = state.detailsLoading;
                this.error = state.error;
                if (state.programDetails) {
                    this.programDetails = state.programDetails;
                    // All data processing happens here when new data arrives
                    this.setupProgramData();
                    this.criteriaData = this.transformCriteriaData(
                        this.programDetails
                    );
                    this.phasesData = this.transformProgramDataToPhaseView(
                        this.programDetails
                    );
                }
            }
        );
        this.subscription.add(stateSub);

        // Subscribe to route params to trigger the data fetch
        const routeSub = this.route.params.subscribe((params) => {
            this.programId = params['id'];
            if (this.programId) {
                this.programService.getProgramDetails(this.programId);
            }
        });
        this.subscription.add(routeSub);
    }

    ngOnDestroy(): void {
        if (this.subscription) {
            this.subscription.unsubscribe();
        }
    }
    loadProgramdetails(): void {
        this.programService.getProgramDetails(this.programId);
    }
    //    Add the new transformation function for phases
    private transformProgramDataToPhaseView(
        apiData: ProgramDetails
    ): PhasesTabData {
        if (!apiData?.phases) {
            return { phases: [] };
        }
        const transformedPhases: PhaseView[] = apiData.phases
            .sort((a, b) => a.number - b.number)
            .map((phase: any) => ({
                id: phase._id,
                title: phase.phaseId.name,
                description: phase.description || '',
                isCurrent: phase.status === 'Current',
                steps: phase.steps.map((step: any) => ({
                    id: step.stepId._id,
                    title: step.stepId.name,
                    description:
                        step.description || 'No description available.',
                    startDate: step.startDate,
                    endDate: step.endDate,
                    status:
                        phase.status === 'Locked' || step.status === 'Locked'
                            ? 'locked'
                            : 'pending',
                    actions:
                        phase.status === 'Current' &&
                        step.stepId.name === 'Candidature'
                            ? [
                                  {
                                      label: 'Apply',
                                      action: () =>
                                          this.openCandidatureModal(
                                              apiData.program
                                          ),
                                      color: 'primary',
                                      disabled: false,
                                  },
                              ]
                            : [],
                })),
            }));
        return { phases: transformedPhases };
    }

    private setupProgramData(): void {
        if (!this.programDetails) return;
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

    private formatDate(dateString: string): string {
        const options: Intl.DateTimeFormatOptions = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    private calculateDuration(startDate: string, endDate: string): string {
        const start = new Date(startDate);
        const end = new Date(endDate);
        let years = end.getFullYear() - start.getFullYear();
        let months = end.getMonth() - start.getMonth();
        if (months < 0) {
            years--;
            months += 12;
        }
        return `${years} year(s) and ${months} month(s)`;
    }

    private transformCriteriaData(
        programDetails: ProgramDetails
    ): CriteriaTabData {
        return {
            eligibilityCriteria: programDetails?.eligibilityCriteria || [],
            assessmentCriteria: programDetails?.assessmentCriteria || [],
        };
    }

    getProgramDurationInMonths(): string {
        const startDate = new Date(this.programDetails.program.startDate);
        const endDate = new Date(this.programDetails.program.endDate);
        const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
        const diffMonths = Math.round(diffTime / (1000 * 60 * 60 * 24 * 30));
        return `${diffMonths} ${diffMonths > 1 ? 'Months' : 'Month'}`;
    }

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
            data: { program, programDetails: this.programDetails },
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

    goBack(): void {
        this.router.navigate(['program/list']);
    }
}
