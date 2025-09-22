import { Component, OnInit, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, formatDate } from '@angular/common';
import { trigger, state, style, transition, animate } from '@angular/animations';
import { MatTabsModule, MatTabGroup, MatTabChangeEvent } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatSliderModule } from '@angular/material/slider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
// shared components
import { PhasesTabComponent } from 'app/modules/shared/phases-tab/phases-tab.component';
import {
  PhasesTabData,
  PhaseView,
  PhaseStepView,
  PhaseAction,
} from 'app/modules/shared/phases-tab/phases-tab.types';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
// services and types
import { ProgramService } from 'app/core/program/program.service';
import { ParticipantService } from 'app/core/participant/participant.service';
import {
  Participant,
  ParticipantStatus,
  PhaseStatistics,
  ParticipantsByPhaseResponse,
} from 'app/core/participant/participant.types';
import { Option } from 'app/core/option/option.types';
import { Phase } from 'app/core/phase/phase.types';
import { PhaseService } from 'app/core/phase/phase.service';
import { ProgramProjectService } from 'app/core/program-project/program-project.service';
import {
  ActivitySector as ProjectActivitySector,
  ActivitySectorsResponse,
} from 'app/core/program-project/program-project.types';
import {
  DemographicStats,
  DemographicStatsResponse,
  PhasesWithStepsByProgramIdResponse,
  ProgramPhase,
  ProgramStep,
} from 'app/core/program/program.types';
import { ActivitySectorService } from 'app/core/activitySector/activity-sector.service';
import {
  ActivitySector,
  ActivitySectorResponse,
} from 'app/core/activitySector/activity-sector.types';
import { StakeholdersComponent } from './stakeholders/stakeholders.component';
import { CriteriaTabComponent } from 'app/modules/shared/criteria-tab/criteria-tab.component';

interface KeyInfo {
  openingDate: string;
  closingDate: string;
  totalAmount: string;
  participantsSought: number;
  programDuration: string;
}

interface ProgramManager {
  coordinator: string;
  projectManager: string;
}

interface StatisticsData {
  applicationsReceived: number;
  approvedApplications: number;
  genderDistribution: {
    men: number;
    women: number;
    youth: number;
  };
  sectorDistribution: {
    technology: number;
    agriculture: number;
    business: number;
    health: number;
  };
}

interface SDGData {
  label: string;
  value: number;
  percentage: number;
  color: string;
}

interface LocalProgramPhase {
  id: number;
  title: string;
  totalCandidates: number;
  admitted: number;
  rejected: number;
  leaveNoOneBehind: number;
}

// Interfaces for participants eligibility response
interface ParticipantEligibility {
  _id: string;
  email: string;
  promoterName: string;
  companyName: string;
  status: string;
  eligibilityPercentage: number;
  registeredAt: string;
  createdAt: string;
  project: {
    id: string;
    title: string;
    usager: {
      function?: string;
    };
  };
  code: string;
}

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalParticipants: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  limit: number;
}

interface ProgramInfo {
  id: string;
  name: string;
  acronym: string;
}

interface EligibilityStats {
  totalParticipants: number;
  averageEligibility: number;
  ranges: {
    excellent: number;
    good: number;
    average: number;
    low: number;
  };
}

interface ParticipantsEligibilityResponse {
  success: boolean;
  message: string;
  data: {
    participants: ParticipantEligibility[];
    pagination: PaginationInfo;
    program: ProgramInfo;
    eligibilityStats: EligibilityStats;
  };
}

@Component({
  selector: 'app-details-program',
  standalone: true,
  imports: [
    CommonModule,
    MatTabsModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressBarModule,
    MatTableModule,
    MatPaginatorModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatCardModule,
    MatCheckboxModule,
    MatDividerModule,
    MatSliderModule,
    MatTooltipModule,
    MatMenuModule,
    FormsModule,
    TranslocoModule,
    PhasesTabComponent,
    PageErrorComponent,
    StakeholdersComponent,
    CriteriaTabComponent,
  ],
  templateUrl: './details-program.component.html',
  styleUrls: ['./details-program.component.scss'],
  animations: [
    trigger('slideInOut', [
      transition(':enter', [
        style({ height: '0px', opacity: 0 }),
        animate('300ms ease-in', style({ height: '*', opacity: 1 })),
      ]),
      transition(':leave', [animate('300ms ease-out', style({ height: '0px', opacity: 0 }))]),
    ]),
  ],
})
export class DetailsProgramComponent implements OnInit {
  @ViewChild('tabGroup') tabGroup!: MatTabGroup;

  programId: any;
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  programDetails: any;
  isLoading: boolean = false;
  phases: Phase[] = [];

  // Navigation des phases
  selectedPhaseIndex: number = 0;
  selectedStepIndex: number = 0;

  // Phases accordion state
  expandedPhases: boolean[] = [];

  // Phases tab component data
  phasesTabData: PhasesTabData | null = null;

  participants: any;
  filteredParticipants: Participant[] = [];
  totalParticipants: number = 0;
  searchTerm: string = '';
  statusFilter: string = '';
  allChecked: boolean = false;
  errorMessage: string = '';

  // Error handling
  criticalError: string | null = null;

  // Dynamic participants data from API
  participantsData: ParticipantEligibility[] = [];
  displayedParticipants: ParticipantEligibility[] = [];
  paginationData: PaginationInfo = {} as PaginationInfo;
  programData: ProgramInfo = {} as ProgramInfo;
  eligibilityStats: EligibilityStats = {} as EligibilityStats;

  // Preselected participants data
  preselectedParticipantsData: ParticipantEligibility[] = [];
  preselectedPaginationData: PaginationInfo = {} as PaginationInfo;
  preselectedEligibilityStats: EligibilityStats = {} as EligibilityStats;

  // Eligibility filter properties
  eligibilityThreshold: number = 0; // Default threshold at 0% to show all participants initially
  eligibilityMin: number = 0;
  eligibilityMax: number = 100;

  // Loading state
  isLoadingGlobal: boolean = false;
  isLoadingProgramDetails: boolean = false;
  isLoadingParticipants: boolean = false;
  isLoadingStakeholders: boolean = false;
  isLoadingPreselected: boolean = false;

  // Activity sectors data
  activitySectors: ProjectActivitySector[] = [];
  totalProjects: number = 0;
  hasActivitySectors: boolean = false;
  isLoadingSectors: boolean = false;

  // Program activity sectors data (new)
  programActivitySectors: ActivitySector[] = [];
  hasProgramActivitySectors: boolean = false;
  isLoadingProgramSectors: boolean = false;

  // Phase statistics data
  phaseStatistics: PhaseStatistics[] = [];
  hasPhaseStatistics: boolean = false;
  isLoadingPhaseStats: boolean = false;
  institutionId: string = localStorage.getItem('institutionId');

  // Demographic statistics data
  demographicStats: DemographicStats | null = null;
  hasDemographicStats: boolean = false;
  isLoadingDemographicStats: boolean = false;

  // Program phases data
  programPhases: ProgramPhase[] = [];
  currentProgramPhase: ProgramPhase | null = null;
  currentProgramStep: ProgramStep | null = null;
  isLoadingProgramPhases: boolean = false;
  hasCurrentPhase: boolean = false;
  currentPhase = 1;

  selectedTabIndex = 0;

  // Data for reusable components
  criteriaData: any = null;
  phasesData: any = null;

  // Participants data
  displayedColumns: string[] = [
    'select',
    'name',
    'email',
    'code',
    'company',
    'sector',
    'status',
    'action',
  ];

  // Statistics data
  statisticsData: StatisticsData = {
    applicationsReceived: 200,
    approvedApplications: 43,
    genderDistribution: {
      men: 10,
      women: 50,
      youth: 40,
    },
    sectorDistribution: {
      technology: 40,
      agriculture: 40,
      business: 40,
      health: 40,
    },
  };

  // Key information
  keyInfo: KeyInfo = {
    openingDate: 'March 12, 2025',
    closingDate: 'April 30, 2025',
    totalAmount: '3 000 000 000 CFA',
    participantsSought: 200,
    programDuration: '11 Months',
  };

  // Program managers
  programManagers: ProgramManager = {
    coordinator: 'M. MBIMO André',
    projectManager: 'Ing NGUESSONG',
  };

  // Key indicators
  keyIndicators = {
    applications: 0,
    remainingDays: '112/112',
    budgetUsed: '0 %',
  };

  sdgData: SDGData[] = [
    {
      label: 'SDG 1: No Poverty',
      value: 32,
      percentage: 16,
      color: '#F59E0B',
    },
    {
      label: 'SDG 3: Good Health and Well Being',
      value: 14,
      percentage: 7,
      color: '#10B981',
    },
    {
      label: 'SDG 8: Decent Work and Economic Growth',
      value: 72,
      percentage: 36,
      color: '#DC2626',
    },
    {
      label: 'SDG 12: No Poverty',
      value: 72,
      percentage: 36,
      color: '#D97706',
    },
    {
      label: 'Other SDG',
      value: 10,
      percentage: 5,
      color: '#D1D5DB',
    },
  ];

  localProgramPhases: LocalProgramPhase[] = [
    {
      id: 1,
      title: 'Identification Of Beneficiaries',
      totalCandidates: 1243,
      admitted: 200,
      rejected: 100,
      leaveNoOneBehind: 800,
    },
    {
      id: 2,
      title: 'Prefinancing',
      totalCandidates: 200,
      admitted: 150,
      rejected: 10,
      leaveNoOneBehind: 40,
    },
  ];

  constructor(
    private _participantService: ParticipantService,
    private _programService: ProgramService,
    private _phaseService: PhaseService,
    private _route: ActivatedRoute,
    private _programProjectService: ProgramProjectService,
    private _activitySectorService: ActivitySectorService,
    private _router: Router,
    private _cdr: ChangeDetectorRef,
    private _translocoService: TranslocoService,
    private _errorHandlingService: ErrorHandlingService
  ) {}

  ngOnInit(): void {
    // Get ID on the URL
    this.programId = this._route.snapshot.paramMap.get('_id');

    this._route.params.pipe(takeUntil(this._unsubscribeAll)).subscribe((params) => {
      if (params['programId']) {
        this.programId = params['programId'];
      }

      // Start global loading
      this.isLoadingGlobal = true;

      // Load eligibility settings
      this.loadEligibilitySettings();

      this.loadParticipants();
      this.loadProgramDetails();
      this.getActivitySectorsByProgramId();
      this.getProgramActivitySectors();
      this.getParticipantsByPhase();
      this.getDemographicStats();
      this.loadParticipantsEligibility();
    });
  }
  //Statistics data
  getProgressWidth(value: number, total: number): number {
    return (value / total) * 100;
  }

  getCircleStrokeDasharray(percentage: number): string {
    const circumference = 2 * Math.PI * 90;
    const strokeDasharray = (percentage / 100) * circumference;
    return `${strokeDasharray} ${circumference}`;
  }

  calculateDuration(startDateStr: string, endDateStr: string): string {
    if (!startDateStr || !endDateStr) return 'N/A';

    const startDate = new Date(startDateStr);
    const endDate = new Date(endDateStr);

    // Calculation of the difference in months
    const months = (endDate.getFullYear() - startDate.getFullYear()) * 12;
    const monthDiff = months + (endDate.getMonth() - startDate.getMonth());

    // Calculation of the difference in days for durations < 1 month
    const dayDiff = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    if (monthDiff === 0) {
      return `${dayDiff} day${dayDiff !== 1 ? 's' : ''}`;
    } else if (monthDiff < 12) {
      return `${monthDiff} month${monthDiff !== 1 ? 's' : ''}`;
    } else {
      const years = Math.floor(monthDiff / 12);
      const remainingMonths = monthDiff % 12;
      return `${years} year${years !== 1 ? 's' : ''}${
        remainingMonths > 0 ? ` ${remainingMonths} month${remainingMonths !== 1 ? 's' : ''}` : ''
      }`;
    }
  }

  calculateRemainingDays(startDateStr: string, endDateStr: string): number {
    if (!startDateStr || !endDateStr) return 0;

    const startDate = new Date(startDateStr);
    const endDate = new Date(endDateStr);
    const currentDate = new Date();

    // If the end date is already past, return 0
    if (endDate < currentDate) {
      return 0;
    }

    // If the program has not started yet, calculate from the start date
    const referenceDate = currentDate < startDate ? startDate : currentDate;

    // Calculate the difference in milliseconds then convert to days
    const timeDiff = endDate.getTime() - referenceDate.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    return Math.max(0, daysDiff);
  }

  calculateTotalDays(startDateStr: string, endDateStr: string): number {
    if (!startDateStr || !endDateStr) return 0;

    const startDate = new Date(startDateStr);
    const endDate = new Date(endDateStr);

    // Calculate the total difference in days
    const timeDiff = endDate.getTime() - startDate.getTime();
    const totalDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    return Math.max(0, totalDays);
  }

  loadProgramDetails(): void {
    this.isLoadingProgramDetails = true;
    this.criticalError = null; // Clear any previous errors

    this._programService.getProgramDetails(this.programId).subscribe({
      next: (response) => {
        this.programDetails = response;

        // Initialize expandedPhases array with false values for the phases from program details
        if (this.programDetails?.phases && this.programDetails.phases.length > 0) {
          this.expandedPhases = new Array(this.programDetails.phases.length).fill(false);
          // Optionally expand the first phase by default
          this.expandedPhases[0] = true;

          // Initialize phases data directly from programDetails
          this.initializePhasesFromProgramDetails();
        }

        // Initialize data for reusable components
        this.initializeCriteriaData();
        this.initializePhasesData();
        this.initializePhasesTabData();

        // Calculate the remaining days once the program details are loaded
        if (this.programDetails?.program?.startDate && this.programDetails?.program?.endDate) {
          const remainingDays = this.calculateRemainingDays(
            this.programDetails.program.startDate,
            this.programDetails.program.endDate
          );
          const totalDays = this.calculateTotalDays(
            this.programDetails.program.startDate,
            this.programDetails.program.endDate
          );

          // Update the key indicators
          this.keyIndicators.remainingDays = `${remainingDays}/${totalDays}`;
        }

        this.isLoading = false;
        this.isLoadingProgramDetails = false;
        this.isLoadingGlobal = false;
      },
      error: (err) => {
        // Use centralized error handling
        const processedError = this._errorHandlingService.processError(err);
        this.criticalError = processedError.message;

        this.isLoading = false;
        this.isLoadingProgramDetails = false;
        this.isLoadingGlobal = false;
      },
    });
  }
  loadParticipants(): void {
    this._participantService.getParticipantsByProgram(this.programId).subscribe({
      next: (response: any[]) => {
        this.participants = response;
        this.filteredParticipants = [...this.participants];
        this.totalParticipants = this.participants.length;

        this.calculateStatistics(response);

        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
      },
    });
  }

  /**
   * Calculate statistics based on participants data
   */
  calculateStatistics(participants: any[]): void {
    if (!participants || !Array.isArray(participants)) {
      return;
    }

    // Applications received = size of the array
    this.statisticsData.applicationsReceived = participants.length;

    // Approved applications = number of participants with approvedAt not null or undefined (this is the number of participants that have been approved)
    this.statisticsData.approvedApplications = participants.filter(
      (participant) => participant.approvedAt !== null && participant.approvedAt !== undefined
    ).length;
  }
  /**
   * Initialize phases data directly from programDetails.phases
   * This replaces the old getPhases() method that made a separate API call
   */
  initializePhasesFromProgramDetails(): void {
    if (!this.programDetails?.phases) {
      this.programPhases = [];
      this.currentProgramPhase = null;
      this.currentProgramStep = null;
      this.hasCurrentPhase = false;
      return;
    }

    // Convert programDetails.phases to the expected format for programPhases
    this.programPhases = this.programDetails.phases.map((phase) => ({
      ...phase,
      phaseId: phase.phaseId,
      steps: phase.steps || [],
    }));

    // Identify the current phase and step
    this.identifyCurrentPhaseAndStepFromProgramDetails();
  }

  /**
   * Identify the current phase and step from programDetails.phases
   */
  private identifyCurrentPhaseAndStepFromProgramDetails(): void {
    if (!this.programDetails?.phases) {
      this.hasCurrentPhase = false;
      return;
    }

    // Find the phase with status "Current"
    const currentPhase = this.programDetails.phases.find((phase) => phase.status === 'Current');

    if (currentPhase) {
      this.currentProgramPhase = currentPhase;
      this.hasCurrentPhase = true;

      // Update currentPhase with the phase number
      const phaseNumber =
        currentPhase.phaseId?.number ||
        this.programDetails.phases.findIndex((p) => p._id === currentPhase._id) + 1;
      this.currentPhase = phaseNumber;

      // Find the current step in this phase (status "Current" or first step available)
      if (currentPhase.steps && currentPhase.steps.length > 0) {
        const currentStep =
          currentPhase.steps.find((step) => step.status === 'Current') ||
          currentPhase.steps.find((step) => step.status === 'Completed') ||
          currentPhase.steps[0];

        this.currentProgramStep = currentStep || null;
      } else {
        this.currentProgramStep = null;
      }
    } else {
      // If no phase is "Current", take the first available phase
      const firstPhase = this.programDetails.phases[0];
      if (firstPhase) {
        this.currentProgramPhase = firstPhase;
        this.hasCurrentPhase = true;
        this.currentPhase = firstPhase.phaseId?.number || 1;

        if (firstPhase.steps && firstPhase.steps.length > 0) {
          this.currentProgramStep = firstPhase.steps[0];
        }
      } else {
        this.currentProgramPhase = null;
        this.currentProgramStep = null;
        this.hasCurrentPhase = false;
      }
    }
  }

  /**
   * @deprecated This method is no longer used. Phases are now loaded directly from programDetails.phases
   * in loadProgramDetails() method.
   */
  getPhases(): void {
    this._phaseService.getPhaseWithStep().subscribe({
      next: (response: any) => {
        // Add startDate and endDate properties to facilitate form binding
        this.phases = response.map((phase) => ({
          ...phase,
          startDate: phase.startDate || null,
          endDate: phase.endDate || null,
          steps: phase.steps.map((step) => ({
            ...step,
            startDate: step.startDate || null,
            endDate: step.endDate || null,
          })),
        }));

        // Initialize expandedPhases array with false values
        this.expandedPhases = new Array(this.phases.length).fill(false);
        // Optionally expand the first phase by default
        if (this.phases.length > 0) {
          this.expandedPhases[0] = true;
        }
      },
      error: (error) => {},
    });
  }

  mapParticipantsData(responseData: any[]): Participant[] {
    return responseData.map((item) => ({
      _id: item._id,
      email: item.email,
      tel: item.phoneNumber || 'N/A',
      code: item.code,
      programId: this.programId,
      promoterName: item.promoterName || 'N/A',
      companyName: item.companyName || 'N/A',
      status: this.mapStatus(item.status),
      checked: false,
    })) as Participant[];
  }

  mapStatus(apiStatus: string): ParticipantStatus {
    switch (apiStatus) {
      case 'invited':
        return 'INVITED';
      case 'pending':
        return 'PENDING';
      case 'registered':
        return 'REGISTERED';
      case 'completed':
        return 'COMPLETED';
      default:
        return 'PENDING';
    }
  }

  changeTab(index: number): void {
    this.selectedTabIndex = index;
  }

  onTabChanged(event: MatTabChangeEvent): void {
    if (this.selectedTabIndex !== event.index) {
      this.selectedTabIndex = event.index;

      this._cdr.detectChanges();
    }
  }

  setActiveTab(index: number): void {
    if (index < 0 || index > 5) {
      return;
    }

    if (this.selectedTabIndex === index) {
      return;
    }
    this.selectedTabIndex = index;
    this._cdr.detectChanges();

    if (this.tabGroup) {
      setTimeout(() => {
        this.tabGroup.selectedIndex = index;
        this._cdr.detectChanges();
      }, 0);
    }

    setTimeout(() => {}, 100);
  }

  applyNow(): void {}

  getFormattedStatus(status: string): string {
    switch (status) {
      case 'invited':
        return 'Invited';
      case 'pending':
        return 'Pending';
      case 'registered':
        return 'Registered';
      case 'completed':
        return 'Completed';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  }

  filterParticipants(): void {
    // Use the new eligibility filtering logic for dynamic participants
    this.applyEligibilityFilter();
  }

  getActivitySectorsByProgramId(): void {
    if (!this.programId) return;

    this.isLoadingSectors = true;
    this._programProjectService.getActivitySectorsByProgramId(this.programId).subscribe({
      next: (response: ActivitySectorsResponse) => {
        this.totalProjects = response.totalProjects;
        this.activitySectors = response.sectors;
        this.hasActivitySectors = response.sectors && response.sectors.length > 0;
        this.isLoadingSectors = false;
      },
      error: (error) => {
        this.hasActivitySectors = false;
        this.isLoadingSectors = false;
        this.totalProjects = 0;
        this.activitySectors = [];
      },
    });
  }

  /**
   * Get program activity sectors
   */
  getProgramActivitySectors(): void {
    if (!this.programId) return;

    this.isLoadingProgramSectors = true;
    this._activitySectorService.getActivitySectorsByProgram(this.programId).subscribe({
      next: (response: ActivitySectorResponse) => {
        this.programActivitySectors = response.data;
        this.hasProgramActivitySectors = response.data && response.data.length > 0;
        this.isLoadingProgramSectors = false;
      },
      error: (error) => {
        this.hasProgramActivitySectors = false;
        this.isLoadingProgramSectors = false;
        this.programActivitySectors = [];
      },
    });
  }

  getParticipantsByPhase(): void {
    this.isLoadingPhaseStats = true;
    this._participantService.getParticipantsByPhase(this.institutionId).subscribe({
      next: (response: ParticipantsByPhaseResponse) => {
        this.phaseStatistics = response.data;
        this.hasPhaseStatistics = response.data && response.data.length > 0;
        this.isLoadingPhaseStats = false;
      },
      error: (error) => {
        this.hasPhaseStatistics = false;
        this.isLoadingPhaseStats = false;
        this.phaseStatistics = [];
      },
    });
  }

  getTotalCandidatesForPhase(phase: PhaseStatistics): number {
    return phase.statuses.reduce((total, status) => total + status.count, 0);
  }

  getStatusCount(phase: PhaseStatistics, statusName: string): number {
    const status = phase.statuses.find((s) => s.status === statusName);
    return status ? status.count : 0;
  }

  getDemographicStats(): void {
    this.isLoadingDemographicStats = true;
    this._programService.getDemographicStats(this.programId).subscribe({
      next: (response: DemographicStatsResponse) => {
        this.demographicStats = response.stats;
        this.hasDemographicStats = response.stats !== null;
        this.isLoadingDemographicStats = false;
      },
      error: (error) => {
        this.hasDemographicStats = false;
        this.isLoadingDemographicStats = false;
        this.demographicStats = null;
      },
    });
  }

  getProgramPhases(): void {
    if (this.programDetails?.phases) {
      this.initializePhasesFromProgramDetails();
    }
  }

  /**
   * Identify the current phase and step based on the "In Progress" status
   */
  private identifyCurrentPhaseAndStep(): void {
    this.currentProgramPhase = null;
    this.currentProgramStep = null;
    this.hasCurrentPhase = false;

    // Search for the phase with the "In Progress" status
    for (const phase of this.programPhases) {
      if (phase.status === 'In Progress') {
        this.currentProgramPhase = phase;

        // Search for the step with the "In Progress" status in this phase
        if (phase.steps && phase.steps.length > 0) {
          for (const step of phase.steps) {
            if (step.status === 'In Progress') {
              this.currentProgramStep = step;
              break;
            }
          }
        }

        this.hasCurrentPhase = true;

        // Update currentPhase for display (based on the phase order + 1)
        this.currentPhase = phase.order + 1;
        return;
      }
    }

    // If no phase with "In Progress" is found, notify the user
    if (!this.hasCurrentPhase) {
      this.notifyUserNoCurrentPhase(
        this._translocoService.translate('ProgramDetails.errors.no-current-phase-found')
      );
    }
  }

  /**
   * Notify the user that no current phase has been found
   */
  private notifyUserNoCurrentPhase(message: string): void {
    this.errorMessage = message;
  }

  /**
   * Get the name of the current phase for display
   */
  getCurrentPhaseName(): string {
    if (this.currentProgramPhase) {
      // New structure from programDetails.phases
      if (
        this.currentProgramPhase.phaseId &&
        typeof this.currentProgramPhase.phaseId === 'object'
      ) {
        return (
          (this.currentProgramPhase.phaseId as any).name ||
          this._translocoService.translate('ProgramDetails.labels.current-phase')
        );
      }
      return (
        this.currentProgramPhase.phaseName ||
        this._translocoService.translate('ProgramDetails.labels.current-phase')
      );
    }
    return this._translocoService.translate('ProgramDetails.labels.no-current-phase');
  }

  /**
   * Get the name of the current step for display
   */
  getCurrentStepName(): string {
    if (this.currentProgramStep) {
      // New structure from programDetails.phases
      if (this.currentProgramStep.stepId && typeof this.currentProgramStep.stepId === 'object') {
        return (
          (this.currentProgramStep.stepId as any).name ||
          this._translocoService.translate('ProgramDetails.labels.current-step')
        );
      }
      return (
        this.currentProgramStep.stepName ||
        this._translocoService.translate('ProgramDetails.labels.current-step')
      );
    }
    return this._translocoService.translate('ProgramDetails.labels.no-current-step');
  }

  /**
   * Get the progress information of the current phase
   */
  getCurrentPhaseProgress(): { current: number; total: number } {
    if (!this.currentProgramPhase) {
      return { current: 0, total: 0 };
    }

    // Calculate the progress based on the phase order
    const totalPhases = this.programPhases.length;
    const currentPhaseNumber = this.currentProgramPhase.order + 1;

    return { current: currentPhaseNumber, total: totalPhases };
  }

  /**
   * Calculate age segment width percentage for progress bars
   */
  getAgeSegmentWidth(segment: string): number {
    if (!this.demographicStats?.age) return 0;

    const totalCount = this.demographicStats.age.count;
    if (totalCount === 0) return 0;

    let count = 0;

    switch (segment) {
      case '21-45':
        // Combine 18-25, 26-35, and 36-45 ranges
        count =
          this.demographicStats.age.ranges['18-25'] +
          this.demographicStats.age.ranges['26-35'] +
          this.demographicStats.age.ranges['36-45'];
        break;
      case '45-65':
        // Combine 46-55 and part of 56+ (assuming 56-65)
        count = this.demographicStats.age.ranges['46-55'];
        break;
      case '65+':
        // 56+ range (assuming this represents 65+)
        count = this.demographicStats.age.ranges['56+'];
        break;
      default:
        return 0;
    }

    return Math.round((count / totalCount) * 100);
  }

  /**
   * Load participants eligibility data from API
   */
  loadParticipantsEligibility(): void {
    if (!this.programId) {
      return;
    }

    this.isLoadingParticipants = true;
    this._participantService
      .getParticipantsEligibility(this.programId)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response: any) => {
          if (response.success && response.data) {
            this.participantsData = response.data.participants || [];
            this.paginationData = response.data.pagination || ({} as PaginationInfo);
            this.programData = response.data.program || ({} as ProgramInfo);
            this.eligibilityStats = response.data.eligibilityStats || ({} as EligibilityStats);

            // Apply initial filtering
            this.applyEligibilityFilter();
          } else {
            this.participantsData = [];
            this.displayedParticipants = [];
          }
          this.isLoadingParticipants = false;
        },
        error: (error) => {
          this.errorMessage = this._translocoService.translate(
            'ProgramDetails.errors.error-loading-participants'
          );
          this.participantsData = [];
          this.displayedParticipants = [];
          this.isLoadingParticipants = false;
        },
      });
  }

  /**
   * Load preselected participants data from API
   */
  loadPreselectedParticipants(): void {
    if (!this.programId) {
      return;
    }

    this.isLoadingPreselected = true;
    this._participantService
      .getPreselectedCandidates(this.programId)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response: any) => {
          if (response.success && response.data) {
            this.preselectedParticipantsData = response.data.participants || [];
            this.preselectedPaginationData = response.data.pagination || ({} as PaginationInfo);
            this.preselectedEligibilityStats =
              response.data.eligibilityStats || ({} as EligibilityStats);

            // Update displayed participants for Step 2
            this.updateDisplayedParticipantsForCurrentStep();
          } else {
            this.preselectedParticipantsData = [];
          }
          this.isLoadingPreselected = false;
        },
        error: (error) => {
          this.preselectedParticipantsData = [];
          this.isLoadingPreselected = false;
        },
      });
  }

  /**
   * Apply eligibility filter to participants
   */
  applyEligibilityFilter(): void {
    if (this.isPreselectionStep()) {
      // For preselection step, show all preselected participants without filtering
      this.displayedParticipants = this.preselectedParticipantsData;
    } else {
      // For application step, filter by eligibility threshold
      this.displayedParticipants = this.participantsData.filter(
        (participant) => participant.eligibilityPercentage >= this.eligibilityThreshold
      );
    }
  }

  /**
   * Handle eligibility threshold change
   */
  onEligibilityThresholdChange(newThreshold: number): void {
    this.eligibilityThreshold = newThreshold;

    // Only apply filter for application step (Step 1)
    if (!this.isPreselectionStep()) {
      this.applyEligibilityFilter();

      // Save the current eligibility settings to sessionStorage
      this.saveEligibilitySettings();
    }
  }

  /**
   * Save eligibility settings for the current program
   */
  private saveEligibilitySettings(): void {
    if (this.programId) {
      const eligibilitySettings = {
        programId: this.programId,
        eligibilityThreshold: this.eligibilityThreshold,
        timestamp: new Date().toISOString(),
      };

      // Save in sessionStorage for persistence during the session
      sessionStorage.setItem(`eligibility_${this.programId}`, JSON.stringify(eligibilitySettings));
    }
  }

  /**
   * Load saved eligibility settings for the current program
   */
  private loadEligibilitySettings(): void {
    if (this.programId) {
      const savedSettings = sessionStorage.getItem(`eligibility_${this.programId}`);
      if (savedSettings) {
        try {
          const settings = JSON.parse(savedSettings);
          if (settings.programId === this.programId) {
            this.eligibilityThreshold = settings.eligibilityThreshold || 0;
          }
        } catch (error) {}
      }
    }
  }

  /**
   * Get eligible participants count
   */
  getEligibleParticipantsCount(): number {
    const currentData = this.getCurrentParticipantsData();
    if (!currentData || currentData.length === 0) return 0;

    if (this.isPreselectionStep()) {
      // For preselection step, return all preselected participants
      return currentData.length;
    } else {
      // For application step, filter by eligibility threshold
      return currentData.filter((p) => p.eligibilityPercentage >= this.eligibilityThreshold).length;
    }
  }

  /**
   * Get the number of participants with 100% eligibility
   */
  getPerfectEligibleCount(): number {
    const currentData = this.getCurrentParticipantsData();
    if (!currentData || currentData.length === 0) {
      return 0;
    }

    return currentData.filter((participant) => participant.eligibilityPercentage === 100).length;
  }

  /**
   * Get the average eligibility rate of all participants
   */
  getAverageEligibilityRate(): number {
    const currentData = this.getCurrentParticipantsData();
    if (!currentData || currentData.length === 0) {
      return 0;
    }

    const sum = currentData.reduce(
      (total, participant) => total + participant.eligibilityPercentage,
      0
    );

    return Math.round(sum / currentData.length);
  }

  /**
   * Get total participants count for current step
   */
  getTotalParticipantsCount(): number {
    const currentData = this.getCurrentParticipantsData();
    return currentData ? currentData.length : 0;
  }

  /**
   * Get color for eligibility percentage (green to red gradient)
   */
  getEligibilityColor(percentage: number): string {
    if (percentage >= 80) return '#22C55E'; // Green
    if (percentage >= 60) return '#84CC16'; // Light green
    if (percentage >= 40) return '#EAB308'; // Yellow
    if (percentage >= 20) return '#F97316'; // Orange
    return '#EF4444'; // Red
  }

  /**
   * Selects a phase and initializes the first step
   */
  selectPhase(phaseIndex: number): void {
    this.selectedPhaseIndex = phaseIndex;
    this.selectedStepIndex = 0; // Reset to first step
  }

  /**
   * Toggle the expansion state of a phase
   */
  togglePhase(phaseIndex: number): void {
    if (!this.expandedPhases[phaseIndex]) {
      this.expandedPhases[phaseIndex] = false;
    }
    this.expandedPhases[phaseIndex] = !this.expandedPhases[phaseIndex];
  }

  /**
   * Select a specific step
   */
  selectStep(stepIndex: number): void {
    this.selectedStepIndex = stepIndex;

    // Load appropriate data based on the selected step
    if (this.selectedPhaseIndex === 0) {
      // Phase 1
      if (stepIndex === 0) {
        // Step 1 - Application List
        this.updateDisplayedParticipantsForCurrentStep();
      } else if (stepIndex === 1) {
        // Step 2 - Preselection List
        this.loadPreselectedParticipants();
      }
    }
  }

  /**
   * Update displayed participants based on current step
   */
  updateDisplayedParticipantsForCurrentStep(): void {
    if (this.selectedPhaseIndex === 0 && this.selectedStepIndex === 1) {
      // Step 2: Show preselected participants
      this.displayedParticipants = this.preselectedParticipantsData;
    } else {
      // Step 1 or other steps: Show regular participants with eligibility filter
      this.applyEligibilityFilter();
    }
  }

  /**
   * Check if we are currently viewing Step 2 (Preselection)
   */
  isPreselectionStep(): boolean {
    return this.selectedPhaseIndex === 0 && this.selectedStepIndex === 1;
  }

  /**
   * Get current participants data based on step
   */
  getCurrentParticipantsData(): ParticipantEligibility[] {
    return this.isPreselectionStep() ? this.preselectedParticipantsData : this.participantsData;
  }

  /**
   * Get current pagination data based on step
   */
  getCurrentPaginationData(): PaginationInfo {
    return this.isPreselectionStep() ? this.preselectedPaginationData : this.paginationData;
  }

  /**
   * Get current eligibility stats based on step
   */
  getCurrentEligibilityStats(): EligibilityStats {
    return this.isPreselectionStep() ? this.preselectedEligibilityStats : this.eligibilityStats;
  }

  /**
   * Gets the currently selected phase
   */
  getSelectedPhase(): any | null {
    if (
      this.programDetails?.phases &&
      this.programDetails.phases.length > this.selectedPhaseIndex
    ) {
      return this.programDetails.phases[this.selectedPhaseIndex];
    }
    return null;
  }

  /**
   * Gets the currently selected step
   */
  getSelectedStep(): any | null {
    const selectedPhase = this.getSelectedPhase();
    if (
      selectedPhase &&
      selectedPhase.steps &&
      selectedPhase.steps.length > this.selectedStepIndex
    ) {
      return selectedPhase.steps[this.selectedStepIndex];
    }
    return null;
  }

  /**
   * Get dynamic title based on current step
   */
  getDynamicTitle(): string {
    if (this.isPreselectionStep()) {
      return `Phase 1 - Step 2: Preselection List`;
    } else {
      return `Phase 1 - Step 1: Application List`;
    }
  }

  /**
   * Format date for display
   */
  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';

    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch (error) {
      return 'Invalid date';
    }
  }

  /**
   * Navigate to confirm distribution modal
   */
  navigateToConfirmDistribution(): void {
    if (this.programId) {
      // Prepare data to send to modal
      const eligibilityData = {
        eligibilityThreshold: this.eligibilityThreshold,
        candidatesCount: this.getEligibleParticipantsCount(),
        totalParticipants: this.participantsData.length,
        programName: this.programData.name || 'Programme',
      };

      // Navigate to modal with data in query params
      this._router.navigate(['/programs/confirm-distribution', this.programId], {
        queryParams: eligibilityData,
      });
    }
  }

  /**
   * Gets dynamic padding for Program Beneficiaries section based on text length
   * @param text The beneficiaries text
   * @returns CSS padding value
   */
  getBeneficiariesPadding(text: string): string {
    if (!text) return '0.5rem 0.75rem';

    const textLength = text.length;

    if (textLength <= 50) {
      return '0.5rem 0.75rem'; // Small padding for short text
    } else if (textLength <= 100) {
      return '0.75rem 1rem'; // Medium padding for medium text
    } else if (textLength <= 200) {
      return '1rem 1.25rem'; // Larger padding for longer text
    } else {
      return '1.25rem 1.5rem'; // Maximum padding for very long text
    }
  }

  /**
   * Gets dynamic border radius for Program Beneficiaries section based on text length
   * @param text The beneficiaries text
   * @returns CSS border-radius value
   */
  getBeneficiariesBorderRadius(text: string): string {
    if (!text) return '0.375rem';

    const textLength = text.length;

    if (textLength <= 30) {
      return '0.375rem'; // 6px - Small radius for very short text
    } else if (textLength <= 60) {
      return '0.5rem'; // 8px - Medium-small radius
    } else if (textLength <= 120) {
      return '0.75rem'; // 12px - Medium radius
    } else if (textLength <= 200) {
      return '1rem'; // 16px - Large radius
    } else {
      return '1.25rem'; // 20px - Maximum radius for very long text
    }
  }

  /**
   * Get color based on importance value (1-7 scale)
   * @param value The importance value from 1 to 7
   * @returns Hex color string
   */
  getImportanceColor(value: number): string {
    if (value >= 6) {
      return '#10B981'; // Green for high importance (Very important/Extremely important)
    } else if (value >= 4) {
      return '#F59E0B'; // Yellow for medium importance (Important/Moderately important)
    } else {
      return '#EF4444'; // Red for low importance (Not important/Slightly important)
    }
  }

  /**
   * Calculate the progress percentage based on the current phase
   */
  getCurrentPhaseProgressPercentage(): number {
    if (!this.programDetails?.phases || this.programDetails.phases.length === 0) {
      return 0;
    }

    // Find the index of the current phase
    const currentPhaseIndex = this.programDetails.phases.findIndex(
      (phase) => phase.status === 'Current'
    );

    if (currentPhaseIndex === -1) {
      // If no current phase, check if there are completed phases
      const completedPhases = this.programDetails.phases.filter(
        (phase) => phase.status === 'Completed'
      ).length;
      return (completedPhases / this.programDetails.phases.length) * 100;
    }

    // Calculate the percentage based on the current phase + completed phases
    const completedPhases = this.programDetails.phases.filter(
      (phase) => phase.status === 'Completed'
    ).length;
    const totalPhases = this.programDetails.phases.length;

    // Progress = (completed phases + 50% of the current phase) / total phases
    return ((completedPhases + 0.5) / totalPhases) * 100;
  }

  /**
   * Get the status of the current phase
   */
  getCurrentPhaseStatus(): string {
    if (!this.programDetails?.phases) {
      return 'Locked';
    }

    const currentPhase = this.programDetails.phases.find((phase) => phase.status === 'Current');
    return currentPhase ? currentPhase.status : 'Locked';
  }

  /**
   * Navigate to dashboard
   */
  navigateToDashboard(): void {
    this._router.navigate(['/dashboards/institution']);
  }

  /**
   * Navigate to programs list
   */
  navigateToProgramsList(): void {
    this._router.navigate(['/programs']);
  }

  /**
   * Initialize criteria data for the criteria-tab component
   */
  private initializeCriteriaData(): void {
    if (!this.programDetails) {
      this.criteriaData = null;
      return;
    }

    this.criteriaData = {
      eligibilityCriteria: this.programDetails.eligibilityCriteria || [],
      assessmentCriteria: this.programDetails.assessmentCriteria || [],
      isInstitutionView: true, // Enable institution-specific features
    };
  }

  /**
   * Initialize phases data for the phases-tab component
   */
  private initializePhasesData(): void {
    if (!this.programDetails?.phases) {
      this.phasesData = null;
      return;
    }

    this.phasesData = {
      phases: this.programDetails.phases,
      // Add institution-specific data
      institutionRights: {
        canEdit: true,
        canDelete: true,
        canAdd: true,
        canViewDetails: true,
        canManageSteps: true,
        canUpdateStatus: true,
      },
      programId: this.programId,
      institutionId: this.institutionId,
      // Add additional institution-specific information
      programDetails: {
        name: this.programDetails.program?.name,
        status: this.programDetails.program?.status,
        startDate: this.programDetails.program?.startDate,
        endDate: this.programDetails.program?.endDate,
      },
    };
  }

  /**
   * Initialize phases tab data for the reusable component
   */
  private initializePhasesTabData(): void {
    if (!this.programDetails?.phases) {
      this.phasesTabData = { phases: [] };
      return;
    }

    const transformedPhases: PhaseView[] = this.programDetails.phases
      .sort((a, b) => a.number - b.number)
      .map((phase: any) => ({
        id: phase._id || phase.id,
        title: phase.name || phase.title || `Phase ${phase.number}`,
        description: phase.description || '',
        isCurrent: phase.status === 'Current',
        steps:
          phase.steps?.map((step: any) => ({
            id: step._id || step.id,
            title: step.name || step.title || `Step ${step.number}`,
            description: step.description || 'No description available.',
            startDate: step.startDate,
            endDate: step.endDate,
            status: this.getStepStatus(step, phase.status),
            actions: this.getStepActions(phase, step),
          })) || [],
      }));

    this.phasesTabData = { phases: transformedPhases };
  }

  /**
   * Get step status based on phase and step data
   */
  private getStepStatus(
    step: any,
    phaseStatus: string
  ): 'completed' | 'in_progress' | 'pending' | 'locked' {
    if (step.status === 'Completed') return 'completed';
    if (step.status === 'In Progress') return 'in_progress';
    if (phaseStatus === 'Locked' || step.status === 'Locked') return 'locked';
    return 'pending';
  }

  /**
   * Get actions available for a specific step
   */
  private getStepActions(phase: any, step: any): PhaseAction[] {
    const actions: PhaseAction[] = [];

    // Only show actions for current phase steps
    if (phase.status === 'Current' && step.name === 'Candidature') {
      actions.push({
        label: 'Apply',
        action: () => this.openCandidatureModal(),
        color: 'primary',
        disabled: false,
      });
    }

    return actions;
  }

  /**
   * Open candidature modal (placeholder for institution functionality)
   */
  private openCandidatureModal(): void {
    // This would open a modal for candidature management in institution context
  }

  /**
   * Handle error retry
   */
  onErrorRetry(): void {
    this.criticalError = null;
    this.loadProgramDetails();
  }
}
