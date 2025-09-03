import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import {
    Program,
    ProgramSmeService,
} from 'app/core/program-sme/program-sme.service';
import { CandidatureDetail } from 'app/core/program-application/program-application.types';
import { TabService } from 'app/core/tab/tab.service';
import {
    CriteriaTabData,
    CriteriaTabComponent,
} from 'app/modules/shared/criteria-tab';
import {
    PhaseAction,
    PhasesTabData,
    PhaseView,
} from 'app/modules/shared/phases-tab/phases-tab.types';
import { PhasesTabComponent } from 'app/modules/shared/phases-tab/phases-tab.component';
import { ApplicationFormComponent } from '../application-form/application-form.component';
import { MatDialog } from '@angular/material/dialog';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-application-details',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        MatProgressSpinnerModule,
        MatIconModule,
        MatButtonModule,
        MatTabsModule,
        MatCardModule,
        MatDividerModule,
        MatChipsModule,
        CriteriaTabComponent,
        PhasesTabComponent,
        PageErrorComponent,
        MatTooltipModule,
    ],
    templateUrl: './application-details.component.html',
    styleUrls: ['./application-details.component.scss'],
})
export class ApplicationDetailsComponent implements OnInit, OnDestroy {
    activeTab: 'details' | 'documents' | 'phases' | 'criteria' = 'details';
    applicationId: string | null = null;
    candidatureDetail: CandidatureDetail | null = null;
    loading = true;
    error: string | null = null;
    criteriaData: CriteriaTabData | null = null;

    private subscription: Subscription = new Subscription();

    expandedPhases: Set<number> = new Set();

    phasesData: PhasesTabData | null = null;

    programId: string | null = null;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private programSmeService: ProgramSmeService,

        private tabService: TabService,
        public dialog: MatDialog,
        private readonly _errorHandlingService: ErrorHandlingService
    ) {}

    ngOnInit(): void {
        // Subscribe to the service's state to get data updates
        const stateSub = this.programSmeService.candidatureState$.subscribe(
            (state) => {
                this.loading = state.detailLoading;
                this.error = state.detailError;
                if (state.candidatureDetail) {
                    this.candidatureDetail = state.candidatureDetail;
                    // All data processing happens here when new data arrives
                    this.criteriaData = this.transformCriteriaData();
                    this.phasesData = this.transformApplicationDataToPhaseView(
                        this.candidatureDetail
                    );
                }
            }
        );
        this.subscription.add(stateSub);

        // Subscribe to route params to trigger the data fetch
        const routeSub = this.route.params.subscribe((params) => {
            this.programId = params['id'];
            if (this.programId) {
                // This call is VOID. It just triggers the fetch in the service.
                // The result will be delivered via the candidatureState$ subscription above.
                this.programSmeService.getCandidatureDetails(this.programId);
            } else {
                this.error = 'Candidature ID not found.';
                this.loading = false;
            }
        });
        this.subscription.add(routeSub);

        const tabSub = this.tabService.activeTab$.subscribe((tab) => {
            if (tab) {
                this.activeTab = tab as
                    | 'details'
                    | 'documents'
                    | 'phases'
                    | 'criteria';
            }
        });
        this.subscription.add(tabSub);
    }

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }

    loadApplicationDetails(): void {
        this.programSmeService.getCandidatureDetails(this.programId);
    }

    private transformApplicationDataToPhaseView(
        apiData: CandidatureDetail
    ): PhasesTabData {
        if (!apiData?.phases) {
            return { phases: [] };
        }
        const transformedPhases: PhaseView[] = apiData.phases
            .sort((a, b) => a.number - b.number)
            .map((phase: any) => ({
                id: phase._id,
                title: phase.name,
                description: `Phase ${phase.number || ''}`,
                isCurrent: phase.isCurrentPhase,
                steps: phase.steps.map((step: any) => ({
                    id: step._id,
                    title: step.name,
                    description:
                        step.description || 'No description available.',
                    startDate: step.startDate,
                    endDate: step.endDate,
                    status: step.isCurrentStep
                        ? 'in_progress'
                        : step.status === 'completed'
                        ? 'completed'
                        : 'pending',
                    actions: this.getActionsForStep(step), // Action logic can be added here in the future
                })),
            }));
        return { phases: transformedPhases };
    }

    /**
     * Determines which actions (buttons) should be available for a given step.
     * @param step The step object from the API.
     * @returns An array of PhaseAction objects.
     */
    private getActionsForStep(step: any): PhaseAction[] {
        const actions: PhaseAction[] = [];

        // Actions are only available for the current step
        // if (!step.isCurrentStep) {
        //     return []; // Return an empty array for non-active steps
        // }
        if (step.name === 'Candidature') {
            actions.push({
                label: 'Apply',
                action: () =>
                    this.openCandidatureModal(this.candidatureDetail.program),
                color: 'primary',
                disabled: false,
            });
        }

        // Define actions based on the step name
        if (step.name === 'Pre-selected') {
            actions.push({
                label: 'Start Evaluation',
                action: () => {},
                color: 'primary',
                disabled: false,
            });
        }

        if (step.name === 'Selected') {
            actions.push({
                label: 'Fill in my needs',
                action: () => {
                    this.router.navigate([
                        '/application/needs',
                        this.candidatureDetail.program._id,
                    ]);
                },
                color: 'primary',
                disabled: false,
            });
        }

        // Add other conditions here for other steps...
        // if (step.name === 'Some Other Step') { ... }

        return actions;
    }

    openCandidatureModal(program: Program): void {
        if (!this.candidatureDetail?.programDetail) return;

        const dialogRef = this.dialog.open(ApplicationFormComponent, {
            width: '800px',
            maxHeight: '90vh',
            data: {
                program: program,
                programDetails: this.candidatureDetail.programDetail,
            },
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (result === 'success' && this.applicationId) {
                this.programSmeService.getCandidatureDetails(
                    this.applicationId
                );
            }
        });
    }

    goBack(): void {
        // Indicate that you want to return to the "My Applications" tab
        this.tabService.setActiveTab('my-candidatures');
        this.tabService.showTabIndicator();
        this.router.navigate(['program/list']);
    }

    viewApplication(id: string): void {}

    viewProjectdetail() {}

    // Setup criteria data for the shared component
    private transformCriteriaData(): CriteriaTabData {
        if (!this.candidatureDetail)
            return { eligibilityCriteria: [], assessmentCriteria: [] };
        return {
            eligibilityCriteria:
                this.candidatureDetail.programDetail?.eligibilityCriteria || [],
            assessmentCriteria:
                this.candidatureDetail.programDetail?.assessmentCriteria || [],
        };
    }
    // Helper method to get document status display
    getStatusClass(status: string): string {
        switch (status?.toLowerCase()) {
            case 'approved':
                return 'status-approved';
            case 'rejected':
                return 'status-rejected';
            case 'pending':
                return 'status-pending';
            default:
                return 'status-default';
        }
    }

    // To toggle phase
    togglePhase(phaseIndex: number): void {
        if (this.expandedPhases.has(phaseIndex)) {
            this.expandedPhases.delete(phaseIndex);
        } else {
            this.expandedPhases.add(phaseIndex);
        }
    }

    isPhaseExpanded(phaseIndex: number): boolean {
        return this.expandedPhases.has(phaseIndex);
    }

    private initializeExpandedPhases(): void {
        if (this.candidatureDetail?.phases) {
            // Find current phase and expand it
            const currentPhaseIndex = this.candidatureDetail.phases.findIndex(
                (phase) => phase.isCurrentPhase
            );
            if (currentPhaseIndex !== -1) {
                this.expandedPhases.clear();
                this.expandedPhases.add(currentPhaseIndex);
            }
        }
    }

    get sortedPhases() {
        return this.candidatureDetail?.phases
            ? [...this.candidatureDetail.phases].sort(
                  (a, b) => a.number - b.number
              )
            : [];
    }
}
