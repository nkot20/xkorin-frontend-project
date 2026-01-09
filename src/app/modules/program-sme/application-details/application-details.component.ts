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
import { MatDialog } from '@angular/material/dialog';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SubmissionDetailsModalComponent } from '../app-submission-details-modal/app-submission-details-modal.component';

// Action type constants matching backend enum
const ACTION_TYPES = {
  OPEN_VIEW_SUBMISSION_MODAL: 'OPEN_VIEW_SUBMISSION_MODAL',
  GOTO_EVALUATION_FORM: 'GOTO_EVALUATION_FORM',
  GOTO_EVALUATION_RESULTS: 'GOTO_EVALUATION_RESULTS',
  GOTO_NEEDS_FORM: 'GOTO_NEEDS_FORM',
  GOTO_VIEW_NEEDS: 'GOTO_VIEW_NEEDS',
} as const;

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

        // Transform phases data
        if (this.candidatureDetail.phases && this.candidatureDetail.phases.length > 0) {
          this.phasesData = this.transformCandidatureDetailPhasesToPhaseView(
            this.candidatureDetail
          );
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
   * Transform candidatureDetail.phases structure to PhaseView format
   */
  private transformCandidatureDetailPhasesToPhaseView(apiData: CandidatureDetail): PhasesTabData {
    if (!apiData?.phases || apiData.phases.length === 0) {
      return { phases: [] };
    }

    const currentPhaseId = apiData.currentPhase?._id;
    const currentStepId = apiData.currentStep?._id;

    const transformedPhases: PhaseView[] = apiData.phases.map((phase) => ({
      id: phase._id,
      title: phase.name,
      description: `Phase ${phase.number} - ${phase.steps?.length || 0} step(s)`,
      isCurrent: phase._id === currentPhaseId,
      steps: (phase.steps || []).map((step) => {
        const isCurrentStep = step._id === currentStepId || step.isCurrentStep === true;

        return {
          id: step._id,
          title: step.name,
          description: `Duration: ${this.calculateDurationInDays(
            step.startDate,
            step.endDate
          )} days`,
          startDate: step.startDate,
          endDate: step.endDate,
          status: this.mapCandidatureStepStatus(step, phase, currentStepId),
          // Use actions from currentStep if this is the current step
          actions:
            isCurrentStep && apiData.currentStep?.actions
              ? this.transformBackendActionsToPhaseActions(
                  apiData.currentStep.actions,
                  apiData.program
                )
              : [],
          isCurrentStep: isCurrentStep,
        };
      }),
    }));

    return { phases: transformedPhases };
  }

  // *****************************Managing actions*****************************
  /**
   * Transform backend actions to PhaseAction format
   */
  private transformBackendActionsToPhaseActions(
    backendActions: any[],
    program: any
  ): PhaseAction[] {
    if (!backendActions || backendActions.length === 0) {
      return [];
    }

    return backendActions
      .filter((action) => action.status === 'enabled')
      .map((action) => {
        // 1. Check if this is the evaluation action
        const isEvaluation = action.type === ACTION_TYPES.GOTO_EVALUATION_FORM;

        return {
          // 2. Override label and icon if it's the evaluation
          label: isEvaluation ? 'Go to Project List to evaluate your project' : action.label,
          icon: isEvaluation ? 'list_alt' : action.icon,

          action: () => this.handleActionByType(action.type, program, action),
          color: this.getActionColor(action.type),
          disabled: false,
          actionState: action.actionState,
        };
      });
  }

  /**
   * Handle action based on type
   */
  private handleActionByType(actionType: string, program: any, actionData: any): void {
    switch (actionType) {
      case ACTION_TYPES.OPEN_VIEW_SUBMISSION_MODAL:
        this.openViewSubmissionModal(program);
        break;

      case ACTION_TYPES.GOTO_EVALUATION_FORM:
        this.navigateToEvaluationForm(program._id);
        break;

      case ACTION_TYPES.GOTO_EVALUATION_RESULTS:
        this.navigateToEvaluationResults(program._id);
        break;

      case ACTION_TYPES.GOTO_NEEDS_FORM:
        this.navigateToNeedsForm(program._id);
        break;

      case ACTION_TYPES.GOTO_VIEW_NEEDS:
        this.navigateToViewNeeds(program._id);
        break;

      default:
        console.warn(`Unknown action type: ${actionType}`);
    }
  }

  /**
   * Get appropriate color for action button based on type
   * Uses explicit Xkorin brand tokens that are styled via Tailwind:
   * - 'xkorin-blue'  → #324894
   * - 'xkorin-green' → #009c58
   */
  private getActionColor(actionType: string): 'xkorin-blue' | 'xkorin-green' {
    switch (actionType) {
      // View/navigation actions → Xkorin blue
      case ACTION_TYPES.OPEN_VIEW_SUBMISSION_MODAL:
      case ACTION_TYPES.GOTO_EVALUATION_RESULTS:
      case ACTION_TYPES.GOTO_VIEW_NEEDS:
        return 'xkorin-blue';

      // Form / submit actions → Xkorin green
      case ACTION_TYPES.GOTO_EVALUATION_FORM:
      case ACTION_TYPES.GOTO_NEEDS_FORM:
        return 'xkorin-green';

      default:
        return 'xkorin-blue';
    }
  }

  /**
   * Handles actions coming from the phases-tab component
   */
  onPhaseAction(event: { action: string; phaseId: string; stepId?: string }): void {
    if (!this.phasesData || !event.action) return;

    // 1. Find the corresponding phase
    const phase = this.phasesData.phases.find((p) => p.id === event.phaseId);
    if (!phase) return;

    let actionToExecute: PhaseAction | undefined;

    // 2. Search for the action within the step (if stepId is present)
    if (event.stepId) {
      const step = phase.steps.find((s) => s.id === event.stepId);
      actionToExecute = step?.actions?.find((a) => a.label === event.action);
    }

    // 3. Execute the action function if it exists
    if (actionToExecute && typeof actionToExecute.action === 'function') {
      actionToExecute.action();
    }
  }

  /**
   * Open modal to view submission details
   */
  private openViewSubmissionModal(program: Program): void {
    if (!this.candidatureDetail) return;

    const dialogRef = this.dialog.open(SubmissionDetailsModalComponent, {
      width: '700px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: {
        candidature: this.candidatureDetail.candidature,
        project: this.candidatureDetail.project,
        programName: program.name || 'Program',
      },
    });
  }

  /**
   * Navigate to evaluation form - redirects to project list with program context
   */
  private navigateToEvaluationForm(programId: string): void {
    // Navigate to project list with program context stored in localStorage
    // This will be picked up by the project list to filter/highlight the project
    // and pass the context when starting the assessment

    if (!this.candidatureDetail?.project?._id) {
      return;
    }

    // Store program context in localStorage for the assessment flow
    const programContext = {
      programId: programId,
      projectId: this.candidatureDetail.project._id,
      context: 'program',
    };

    localStorage.setItem('assessmentContext', JSON.stringify(programContext));

    // Navigate to project list
    this.router.navigate(['/project/list'], {
      queryParams: {
        highlightProject: this.candidatureDetail.project._id,
      },
    });
  }

  /**
   * Navigate to evaluation results
   */
  private navigateToEvaluationResults(programId: string): void {
    this.router.navigate(['/application/evaluation-results', programId]);
  }

  /**
   * Navigate to needs form
   */
  private navigateToNeedsForm(programId: string): void {
    this.router.navigate(['/application/needs', programId]);
  }

  /**
   * Navigate to view submitted needs
   */
  private navigateToViewNeeds(programId: string): void {
    this.router.navigate(['/application/needs-view', programId]);
  }

  // *********************************************** Enf of managing actions ***************************************************

  /**
   * Map step status based on phase userStatus and step data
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

  goBack(): void {
    // Indicate that you want to return to the "My Applications" tab
    this.tabService.setActiveTab('my-candidatures');
    this.tabService.showTabIndicator();
    this.router.navigate(['program/list']);
  }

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
    return {
      eligibilityCriteria: {
        applicantCriteria: applicantCriteria,
        projectCriteria: projectCriteria,
      },
      assessmentCriteria: criteriaAssessment,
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
    const coordinator = this.candidatureDetail?.program?.stakeholders?.find(
      (stakeholder: any) => stakeholder.role === 'coordinator'
    );

    if (coordinator?.user?.name) {
      return coordinator.user.name;
    }

    return 'Not defined';
  }
}
