import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { Program, ProgramDetails } from 'app/core/program-sme/program-sme.types';
import { ProgramSmeService } from 'app/core/program-sme/program-sme.service';
import { ApplicationFormComponent } from '../application-form/application-form.component';
import { MatDialog } from '@angular/material/dialog';
import { CriteriaTabData, CriteriaTabComponent } from 'app/modules/shared/criteria-tab';
import { PhasesTabComponent } from 'app/modules/shared/phases-tab/phases-tab.component';
import { PhasesTabData, PhaseView } from 'app/modules/shared/phases-tab/phases-tab.types';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProfileCompletionGuardService } from 'app/core/guards/profile-completion-guard.service';
import { ProfileCompletionRequiredModalComponent } from 'app/modules/shared/profile-completion-required-modal/profile-completion-required-modal.component';
import { AuthService } from 'app/core/auth/auth.service';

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
    private readonly _errorHandlingService: ErrorHandlingService,
    private profileGuardService: ProfileCompletionGuardService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.subscription = new Subscription();

    // Subscribe to the service's state to get data updates
    const stateSub = this.programService.programState$.subscribe((state) => {
      this.isLoading = state.detailsLoading;
      this.error = state.error;
      if (state.programDetails) {
        this.programDetails = state.programDetails;
        // All data processing happens here when new data arrives
        this.setupProgramData();
        this.criteriaData = this.transformCriteriaData(this.programDetails);
        this.phasesData = this.transformProgramDataToPhaseView(this.programDetails);
      }
    });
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
  private transformProgramDataToPhaseView(apiData: ProgramDetails): PhasesTabData {
    if (!apiData?.programSteps?.phasesWithSteps) {
      return { phases: [] };
    }

    const transformedPhases: PhaseView[] = apiData.programSteps.phasesWithSteps.map(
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
          actions: this.getActionsForStep(programStep, apiData.program),
        })),
      })
    );

    return { phases: transformedPhases };
  }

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

  private getActionsForStep(programStep: any, program: Program): any[] {
    const actions: any[] = [];

    if (programStep.step.name === 'Candidature' && programStep.status === 'current') {
      actions.push({
        label: 'Apply',
        action: () => this.openCandidatureModal(program),
        color: 'primary',
        disabled: false,
      });
    }

    return actions;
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
        coordinator: this.programDetails.program.coordinatorName || 'Not specified',
        projectManager: 'Not specified',
      },
    };
  }

  private formatDate(dateString: string): string {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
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

  private transformCriteriaData(programDetails: ProgramDetails): CriteriaTabData {
    // Handle the new API structure where eligibilityCriteria and assessmentCriteria are objects
    const eligibilityCriteria = programDetails?.eligibilityCriteria || {
      applicantCriteria: [],
      projectCriteria: [],
    };
    const assessmentCriteria = programDetails?.assessmentCriteria || { criteria: [] };

    // Transform eligibility criteria to match the expected format
    const transformEligibilityCriteria = (criteria: any[]) => {
      return criteria.map((criterion) => ({
        id: criterion._id,
        name: criterion.description || criterion.standardField?.name,
        description: criterion.standardField?.description,
        validationRules: criterion.validationRules || [],
        standardFieldId: criterion.standardField
          ? {
              type: criterion.standardField.type || 'TEXT',
              options: criterion.standardField.options || [],
            }
          : undefined,
      }));
    };

    const result = {
      eligibilityCriteria: {
        applicantCriteria: transformEligibilityCriteria(
          eligibilityCriteria.applicantCriteria || []
        ),
        projectCriteria: transformEligibilityCriteria(eligibilityCriteria.projectCriteria || []),
      },
      assessmentCriteria: (assessmentCriteria.criteria || []).map((criterion) => ({
        id: criterion._id,
        title: criterion.title,
        description: criterion.description,
        option: criterion.option,
      })),
    };

    return result;
  }

  getProgramDurationInMonths(): string {
    const startDate = new Date(this.programDetails.program.startDate);
    const endDate = new Date(this.programDetails.program.endDate);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    const diffMonths = Math.round(diffTime / (1000 * 60 * 60 * 24 * 30));
    return `${diffMonths} ${diffMonths > 1 ? 'Months' : 'Month'}`;
  }

  getActivitySector() {
    if (!this.programDetails?.eligibilityCriteria) return null;

    // Check in applicantCriteria first
    const applicantMatch = this.programDetails.eligibilityCriteria.applicantCriteria?.find(
      (item: any) => item.standardField?.name === "Secteur d'activité"
    );
    if (applicantMatch) return applicantMatch;

    // Check in projectCriteria
    const projectMatch = this.programDetails.eligibilityCriteria.projectCriteria?.find(
      (item: any) => item.standardField?.name === "Secteur d'activité"
    );
    return projectMatch || null;
  }

  openCandidatureModal(program: Program): void {
    // Check if profile is complete for PME users with fresh data
    this.profileGuardService.isPMEProfileCompleteAsync().subscribe((isComplete) => {
      if (!isComplete) {
        this.showProfileCompletionRequiredModal('apply_program');
        return;
      }

      // Profile is complete, proceed with application
      this.proceedWithApplication(program);
    });
  }

  /**
   * Proceed with application after profile check
   */
  private proceedWithApplication(program: Program): void {
    this.currentProgram = program;
    const dialogRef = this.dialog.open(ApplicationFormComponent, {
      width: '800px',
      maxHeight: '90vh',
      data: { program, programDetails: this.programDetails },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === 'success') {
        if (this.programDetails?.program._id) {
          this.programService.getProgramDetails(this.programDetails.program._id);
        } else {
          this.programService.getOpenPrograms();
        }
      }
    });
  }

  goBack(): void {
    this.router.navigate(['program/list']);
  }

  /**
   * Get coordinator name from stakeholders data
   */
  getCoordinatorName(): string {
    // First try to get from program data (legacy)
    if (this.programDetails?.program?.coordinatorName) {
      return this.programDetails.program.coordinatorName;
    }

    // Try to get from stakeholders with coordinator role
    const coordinator = this.programDetails?.stakeholders?.byRole?.coordinator?.[0];
    if (coordinator?.userOrganisation?.user?.name) {
      return coordinator.userOrganisation.user.name;
    }

    return 'Not defined';
  }

  /**
   * Get project manager name from stakeholders data
   */
  getProjectManagerName(): string {
    // Try to get from stakeholders with project manager role
    const projectManager = this.programDetails?.stakeholders?.byRole?.projectManager?.[0];
    if (projectManager?.userOrganisation?.user?.name) {
      return projectManager.userOrganisation.user.name;
    }

    return 'Not defined';
  }

  /**
   * Get admin name from stakeholders data
   */
  getAdminName(): string {
    // Try to get from stakeholders with admin role
    const admin = this.programDetails?.stakeholders?.byRole?.admin?.[0];
    if (admin?.userOrganisation?.user?.name) {
      return admin.userOrganisation.user.name;
    }

    // Fallback: try to get from institution data
    if (this.programDetails?.institution?.name) {
      return this.programDetails.institution.name;
    }

    return 'Not defined';
  }

  /**
   * Show profile completion required modal
   */
  private showProfileCompletionRequiredModal(actionType: 'create_project' | 'apply_program'): void {
    const user = this.authService.user;
    if (!user) return;

    const dialogRef = this.dialog.open(ProfileCompletionRequiredModalComponent, {
      width: '600px',
      maxWidth: '95vw',
      disableClose: false,
      panelClass: 'profile-completion-required-dialog',
      data: {
        userRole: user.role || [],
        actionType: actionType,
      },
    });

    dialogRef.afterClosed().subscribe(() => {
      // Refresh profile completion status after modal closes
      this.profileGuardService.refreshProfileCompletion();
    });
  }
}
