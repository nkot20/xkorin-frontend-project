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
import { Program, ProgramSmeService } from 'app/core/program-sme/program-sme.service';
import { CandidatureDetail } from 'app/core/program-application/program-application.types';
import { TabService } from 'app/core/tab/tab.service';
import { CriteriaTabData, CriteriaTabComponent } from 'app/modules/shared/criteria-tab';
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
  activeTab: 'details' | 'phases' | 'criteria' = 'details';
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
    const stateSub = this.programSmeService.candidatureState$.subscribe((state) => {
      this.loading = state.detailLoading;
      this.error = state.detailError;
      if (state.candidatureDetail) {
        this.candidatureDetail = state.candidatureDetail;
        // All data processing happens here when new data arrives
        this.criteriaData = this.transformCriteriaData();

        // Check if we have the new phase structure (from candidatureDetail.phases)
        // or the old structure (from candidatureDetail.programDetail.programSteps)
        if (this.candidatureDetail.phases && this.candidatureDetail.phases.length > 0) {
          // New structure: transform from candidatureDetail.phases
          this.phasesData = this.transformCandidatureDetailPhasesToPhaseView(
            this.candidatureDetail
          );
        } else if (this.candidatureDetail.programDetail?.programSteps?.phasesWithSteps) {
          // Old structure: transform from programDetail.programSteps
          this.phasesData = this.transformApplicationDataToPhaseView(this.candidatureDetail);
        } else {
          this.phasesData = { phases: [] };
        }

        // Initialize expanded phases after data is loaded
        this.initializeExpandedPhases();
      }
    });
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
        this.activeTab = tab as 'details' | 'phases' | 'criteria';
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

  /**
   * Transform the new candidatureDetail.phases structure to PhaseView format
   * This handles the structure with isCurrentPhase, isCurrentStep, and userStatus
   */
  private transformCandidatureDetailPhasesToPhaseView(apiData: CandidatureDetail): PhasesTabData {
    if (!apiData?.phases || apiData.phases.length === 0) {
      return { phases: [] };
    }

    // Get current phase and step from the API response
    const currentPhaseId = apiData.currentPhase?._id;
    const currentStepId = apiData.currentStep?._id;

    const transformedPhases: PhaseView[] = apiData.phases.map((phase) => ({
      id: phase._id,
      title: phase.name,
      description: `Phase ${phase.number} - ${phase.steps?.length || 0} step(s)`,
      // Use currentPhaseId to determine if this phase should be highlighted
      isCurrent: phase._id === currentPhaseId,
      steps: (phase.steps || []).map((step) => ({
        id: step._id,
        title: step.name,
        description: `Duration: ${this.calculateDurationInDays(step.startDate, step.endDate)} days`,
        startDate: step.startDate,
        endDate: step.endDate,
        // Map the step status based on isCurrentStep and phase userStatus
        status: this.mapCandidatureStepStatus(step, phase, currentStepId),
        actions: this.getActionsForCandidatureStep(step, phase, apiData.program, currentStepId),
        // Add special property to mark current step
        isCurrentStep: step._id === currentStepId || step.isCurrentStep === true,
      })),
    }));

    return { phases: transformedPhases };
  }

  /**
   * Map step status for the new candidatureDetail.phases structure
   * Takes into account isCurrentStep, phase userStatus, and step status
   */
  private mapCandidatureStepStatus(
    step: any,
    phase: any,
    currentStepId?: string
  ): 'pending' | 'in_progress' | 'completed' | 'locked' {
    // If the phase is locked for the user, all steps are locked
    if (phase.userStatus === 'locked') {
      return 'locked';
    }

    // If this is the current step, it's in progress
    if (step._id === currentStepId || step.isCurrentStep === true) {
      return 'in_progress';
    }

    // If step has explicit status, use it
    if (step.status) {
      switch (step.status.toLowerCase()) {
        case 'completed':
          return 'completed';
        case 'in_progress':
        case 'current':
          return 'in_progress';
        case 'locked':
          return 'locked';
        case 'pending':
          return 'pending';
      }
    }

    // Check if the step date has passed (completed) or not started yet (pending)
    const now = new Date();
    const stepStartDate = new Date(step.startDate);
    const stepEndDate = new Date(step.endDate);

    if (now > stepEndDate) {
      return 'completed';
    } else if (now >= stepStartDate && now <= stepEndDate) {
      return 'in_progress';
    } else {
      return 'pending';
    }
  }

  /**
   * Get actions for steps in the new candidatureDetail.phases structure
   * Only show actions if the user has access (not locked) and it's the current step
   */
  private getActionsForCandidatureStep(
    step: any,
    phase: any,
    program: any,
    currentStepId?: string
  ): PhaseAction[] {
    const actions: PhaseAction[] = [];

    // Don't show actions if the phase is locked for the user
    if (phase.userStatus === 'locked') {
      return actions;
    }

    // Only show actions for the current step
    const isCurrentStep = step._id === currentStepId || step.isCurrentStep === true;

    if (!isCurrentStep) {
      return actions;
    }

    // Define actions based on step name
    if (step.name === 'Candidature') {
      actions.push({
        label: 'Apply',
        action: () => this.openCandidatureModal(program),
        color: 'primary',
        disabled: false,
      });
    }

    if (step.name === 'Pre-selected') {
      actions.push({
        label: 'Start evaluation',
        action: () => {},
        color: 'primary',
        disabled: false,
      });
    }

    if (step.name === 'Selected') {
      actions.push({
        label: 'Fill in my needs',
        action: () => {
          this.router.navigate(['/application/needs', program._id]);
        },
        color: 'primary',
        disabled: false,
      });
    }

    return actions;
  }

  /**
   * Calculate duration in days between two dates
   */
  private calculateDurationInDays(startDate: string, endDate: string): number {
    if (!startDate || !endDate) return 0;

    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
  }

  /**
   * OLD TRANSFORMATION METHOD - kept for backward compatibility
   * Transform the old programDetail.programSteps structure to PhaseView format
   * This is used when the API returns the old structure
   */
  private transformApplicationDataToPhaseView(apiData: CandidatureDetail): PhasesTabData {
    if (!apiData?.programDetail?.programSteps?.phasesWithSteps) {
      return { phases: [] };
    }

    const transformedPhases: PhaseView[] = apiData.programDetail.programSteps.phasesWithSteps.map(
      (phaseWithSteps) => ({
        id: phaseWithSteps.phase._id,
        title: phaseWithSteps.phase.name,
        description: `Phase with ${phaseWithSteps.totalSteps} step(s)`,
        isCurrent: phaseWithSteps.steps.some((step) => step.status === 'current'),
        steps: phaseWithSteps.steps.map((programStep) => ({
          id: programStep._id,
          title: programStep.step.name,
          description: `Duration: ${programStep.durationInDays} days`,
          startDate: programStep.startDate,
          endDate: programStep.endDate,
          status: this.mapStepStatus(programStep.status),
          actions: this.getActionsForStep(programStep),
        })),
      })
    );

    return { phases: transformedPhases };
  }

  /**
   * OLD STATUS MAPPING - kept for backward compatibility with old structure
   */
  private mapStepStatus(status: string): 'pending' | 'in_progress' | 'completed' | 'locked' {
    switch (status?.toLowerCase()) {
      case 'current':
        return 'in_progress';
      case 'completed':
        return 'completed';
      case 'locked':
        return 'locked';
      default:
        return 'pending';
    }
  }

  /**
   * OLD ACTIONS METHOD - kept for backward compatibility with old structure
   * Determines which actions (buttons) should be available for a given step.
   * @param programStep The program step object from the API.
   * @returns An array of PhaseAction objects.
   */
  private getActionsForStep(programStep: any): PhaseAction[] {
    const actions: PhaseAction[] = [];

    // Actions are only available for the current step
    if (programStep.status !== 'current') {
      return actions;
    }

    if (programStep.step.name === 'Candidature') {
      actions.push({
        label: 'Apply',
        action: () => this.openCandidatureModal(this.candidatureDetail.program),
        color: 'primary',
        disabled: false,
      });
    }

    // Define actions based on the step name
    if (programStep.step.name === 'Pre-selected') {
      actions.push({
        label: 'Start evaluation',
        action: () => {},
        color: 'primary',
        disabled: false,
      });
    }

    if (programStep.step.name === 'Selected') {
      actions.push({
        label: 'Fill in my needs',
        action: () => {
          this.router.navigate(['/application/needs', this.candidatureDetail.program._id]);
        },
        color: 'primary',
        disabled: false,
      });
    }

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
        this.programSmeService.getCandidatureDetails(this.applicationId);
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
    // If there are no details, return the new empty structure for criteria
    if (!this.candidatureDetail?.program) {
      return {
        eligibilityCriteria: { applicantCriteria: [], projectCriteria: [] },
        assessmentCriteria: [],
      };
    }

    const program = this.candidatureDetail.program;

    // Handle the new API structure where criteria are directly in program
    const criteriaEligibility = (program as any).criteriaEligibility || [];
    const criteriaAssessment = (program as any).criteriaAssessment || [];

    // Separate applicant and project criteria based on entity field
    const applicantCriteria =
      criteriaEligibility.filter((criteria) => criteria.entity === 'applicant') || [];
    const projectCriteria =
      criteriaEligibility.filter((criteria) => criteria.entity === 'project') || [];

    // Return the data mapped to the expected structure
    const result = {
      eligibilityCriteria: {
        applicantCriteria: applicantCriteria,
        projectCriteria: projectCriteria,
      },
      assessmentCriteria: criteriaAssessment,
    };

    return result;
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
    if (this.candidatureDetail?.phases && this.candidatureDetail?.currentPhase) {
      // Find current phase and expand it
      const currentPhaseIndex = this.candidatureDetail.phases.findIndex(
        (phase) => phase._id === this.candidatureDetail.currentPhase._id
      );
      if (currentPhaseIndex !== -1) {
        this.expandedPhases.clear();
        this.expandedPhases.add(currentPhaseIndex);
      }
    }
  }

  get sortedPhases() {
    return this.candidatureDetail?.phases
      ? [...this.candidatureDetail.phases].sort((a, b) => a.number - b.number)
      : [];
  }

  // Centralized date formatting in English for UI consistency
  formatDate(dateInput?: string | Date | null): string {
    if (!dateInput) return '';
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  /**
   * Get admin name from stakeholders data
   */
  getAdminName(): string {
    // Try to get from stakeholders with admin role
    const admin = this.candidatureDetail?.program?.stakeholders?.find(
      (stakeholder: any) => stakeholder.role === 'admin'
    );

    if (admin?.user?.name) {
      return admin.user.name;
    }

    return 'Not defined';
  }

  /**
   * Get coordinator name from stakeholders data
   */
  getCoordinatorName(): string {
    // Try to get from stakeholders with coordinator role
    const coordinator = this.candidatureDetail?.program?.stakeholders?.find(
      (stakeholder: any) => stakeholder.role === 'coordinator'
    );
    if (coordinator?.user?.name) {
      return coordinator.user.name;
    }

    return 'Not defined';
  }
}
