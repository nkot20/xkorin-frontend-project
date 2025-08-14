import { AsyncPipe, DecimalPipe, NgFor, NgIf } from '@angular/common';
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    OnDestroy,
    OnInit,
    ViewEncapsulation, OnChanges, SimpleChanges,
    Input
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { AnalyticsService } from 'app/modules/admin/dashboards/analytics/analytics.service';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';
import {Observable, Subject, takeUntil} from 'rxjs';
import {User} from "../../../../core/user/user.types";
import {ProjectService} from "../project/project.service";
import {UserService} from "../../../../core/user/user.service";
import {ExamService} from "../../../../core/exam/exam.service";
import {ParticipantService} from "../../../../core/participant/participant.service";
import { ParticipantEvolutionByProgramResponse, PhaseStatistics, StepStatistics, ParticipantsByPhaseResponse } from "../../../../core/participant/participant.types";
import {ImprintService} from "../../../../core/imprint/imprint.service";
import {MatCardModule} from "@angular/material/card";
import {TranslocoModule} from "@ngneat/transloco";
import {MatSelectModule} from "@angular/material/select";
import { ProgramService } from 'app/core/program/program.service';
import { Program } from 'app/core/program/program.types';
import { ResourceInstitutionService } from 'app/core/resource-institution/resource-institution.service';

// Location interface for geolocation
interface LocationData {
    name?: string;
    coordinates?: {
        type: 'Point';
        coordinates: [number, number]; // [longitude, latitude]
    };
}

// Extended Program interface with location
interface ProgramWithLocation extends Program {
    location?: LocationData;
}

interface PhaseData {
  label: string;
  admitted: number;
  total: number;
}

interface PyramidData {
  phase: string;
  admitted: number;
  rejected: number;
  total: number;
  admittedPercentage: number;
  rejectedPercentage: number;
}

@Component({
    selector       : 'analytics',
    templateUrl    : './analytics.component.html',
    styleUrls      : ['./analytics.component.scss'],
    encapsulation  : ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone     : true,
    imports: [MatButtonModule, MatIconModule, MatMenuModule, MatButtonToggleModule, NgApexchartsModule, MatTooltipModule, NgFor, DecimalPipe, MatCardModule, NgIf, TranslocoModule, MatSelectModule],
})
export class AnalyticsComponent implements OnInit, OnDestroy, OnChanges {
    @Input() programes: any[] = [
        { _id: 'prog-1', name: 'Programme Master Data Science' },
        { _id: 'prog-2', name: 'Programme Master IA' },
        { _id: 'prog-3', name: 'Programme MBA' }
    ];

    // Données statiques pour test
    private staticData: PhaseData[] = [
        { label: 'Phase 1 - Candidature', admitted: 1081, total: 1100 },
        { label: 'Phase 2 - Pré-sélection', admitted: 871, total: 1081 },
        { label: 'Phase 3 - Entretien', admitted: 450, total: 871 },
        { label: 'Phase 4 - Test technique', admitted: 320, total: 450 },
        { label: 'Phase 5 - Admission finale', admitted: 180, total: 320 }
    ];
  
      // Propriétés du SVG
        svgWidth = 800;
        svgHeight = 500;
        paddingTop = 50;
        paddingBottom = 80;
        paddingLeft = 100;
        paddingRight = 100;
        barHeight = 30;
        barSpacing = 60;

        // Données calculées
        pyramidData: PyramidData[] = [];
        maxValue = 0;
        scale = 1;
        centerX = 400;

        // Statistiques
        totalParticipants = 0;
        totalAdmitted = 0;
        totalRejected = 0;

    diagramPhases: { label: string, admitted: number, total: number }[] = [];
    

    data: any;
    infosDetails: any;
    private _unsubscribeAll: Subject<any> = new Subject<any>();
    user$: Observable<any>;
    user: User;
    exams: any[];
    examsXkorin: any[];
    isLoading = false; 
    isLoadingXkorin = false; 
    isLoadingInfosDetails = false;
    totalAmount: number = 0;
    totalAmountXkorin: number = 0;

    // Program selection properties
    programs: Program[] = [];
    isLoadingPrograms = false;
    selectedProgramForResourcesRatio: Program | null = null;
    selectedProgramForJourney: Program | null = null;
    selectedProgramIdForResourcesRatio: string = '';
    selectedProgramIdForJourney: string = '';
    
    // Progression Tunnel program selection
    selectedProgramForProgressionTunnel: Program | null = null;
    selectedProgramIdForProgressionTunnel: string = '';
    selectedPhaseForProgressionTunnel: PhaseStatistics | null = null;
    selectedStepForProgressionTunnel: StepStatistics | null = null;
    availablePhasesForProgressionTunnel: PhaseStatistics[] = [];
    availableStepsForProgressionTunnel: StepStatistics[] = [];
    rawParticipantsByPhaseData: ParticipantsByPhaseResponse | null = null;
    
    // Comparison program selection
    selectedProgramForComparison: Program | null = null;
    selectedProgramIdForComparison: string = '';
    
    // Comparison status selection
    selectedStatusForComparison1: string = 'registered';
    selectedStatusForComparison2: string = 'completed';
    participantEvolutionByProgram: any = null;
    isLoadingParticipantEvolutionByProgram = false;
    
    // Available statuses for comparison
    availableStatuses = [
        { key: 'pending', label: 'Pending' },
        { key: 'invited', label: 'Invited' },
        { key: 'registered', label: 'Registered' },
        { key: 'approved', label: 'Approved' },
        { key: 'preselected', label: 'Preselected' },
        { key: 'rejected', label: 'Rejected' },
        { key: 'completed', label: 'Completed' }
    ];
    
    // Geolocation properties
    availableLocations: LocationData[] = [];
    selectedLocation: LocationData | null = null;
    isLocationFilterActive: boolean = false;
    filteredProgramsByLocation: Program[] = [];
    
    // Current user location
    currentUserLocation: LocationData | null = null;
    isLoadingLocation: boolean = false;

    // Stats dashboard
    totalCandidates: number = 450;
    selectedCandidates: number = 175;
    totalPrograms: number = 24;
    activePrograms: number = 0; // Will be calculated dynamically
    selectionRate: number = 39;
    growthRate: number = 12.5;
    currentParticipants: number = 91;
    
    // API Data properties
    demographicStats: any = null;
    phasesWithSteps: any = null;
    programParticipantsByPhaseAndStep: any = null;
    allocatedToEstimatedRatio: any = null;
    activeProgramCount: any = null;
    participantsByInstitution: any = null;
    participantCountEvolution: any = null;
    participantSelectionRateData: any = null;
    globalParticipantSelectionRate: any = null;
    participantGrowthRateData: any = null;
    selectedParticipantsCountData: any = null;
    selectionRateComparisonData: any = null;
    participantsByPhaseData: any = null;
    participantEvolutionStatusData: any = null;
    
    // Loading states for API calls
    isLoadingDemographicStats = false;
    isLoadingPhasesWithSteps = false;
    isLoadingProgramParticipants = false;
    isLoadingAllocatedRatio = false;
    isLoadingActiveProgramCount = false;
    isLoadingParticipantsByInstitution = false;
    isLoadingParticipantEvolution = false;
    isLoadingSelectionRate = false;
    isLoadingGrowthRate = false;
    isLoadingSelectedParticipants = false;
    isLoadingSelectionComparison = false;
    isLoadingParticipantsByPhase = false;
    isLoadingEvolutionStatus = false;
    
    // Institution and Program IDs
    institutionId: string = '';
    currentProgramId: string = '';
    
    // Resources to Needs Ratio
    resourcesRatio: number = 0;
    resourcesRatioPercentage: string = '0%';
    allocatedResources: number = 0;
    estimatedNeeds: number = 0;
    auditedResources: number = 0;
    resourceCoverage: number = 0;
    
    // Allocated to Audited Ratio
    allocatedToAuditedRatio: number = 0;
    allocatedToAuditedRatioPercentage: string = '0%';
    
    // Resources Bar Chart
    resourcesBarChartSeries: any[] = [];
    resourcesBarChartOptions: ApexOptions = {};
    
    // Program resource ratios data
    programResourceRatios: any = null;
    isLoadingProgramResourceRatios = false; 
    chartYAxisTicks: number[] = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    
    // Resource ratios evolution data
    resourceRatiosEvolution: any = null;
    isLoadingResourceRatiosEvolution = false;
    
    // Program Journey data
    journeyPhases: any[] = [];
    
    // Computed journey phase stats
    phaseStats: any = {
        phase1: { admitted: 0, percentage: 0 },
        phase2: { admitted: 0, percentage: 0 },
        phase3: { admitted: 0, percentage: 0 },
        phase4: { admitted: 0, percentage: 0 },
        totalNotCompleted: 0,
        totalNotCompletedPercentage: 0,
        totalInitialCandidates: 0,
        totalFinalCompleted: 0,
        finalCompletionPercentage: 0
    };
    
    // Progression tunnel - dynamic data
    progressionTunnel: any = {
        statusCounts: [],
        totalParticipants: 0
    };

    examSeries: any[];
    examChartOptions: ApexOptions;
    examSeriesXkorin: any[];
    examChartOptionsXkorin: ApexOptions;
    
    // Resources Ratio chart
    resourcesRatioSeries: any[];
    resourcesRatioOptions: ApexOptions;
    
    
    comparisonSeries: any[];
    comparisonOptions: ApexOptions;
    
    selectedFilter: string = 'Entrepreneurship';

    /**
     * Constructor
     */
    constructor(
        private _projectService: ProjectService,
        private _router: Router,
        private _userService: UserService,
        private _examService: ExamService,
        private _imprintService: ImprintService,
        private _participantService: ParticipantService,
        private _programService: ProgramService,
        private _resourceInstitutionService: ResourceInstitutionService,
        private cdr: ChangeDetectorRef
    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void {
        // Get the data
        this._projectService.data$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((data) => {
                // Store the data
                this.data = data;
            });

        this.user$ = this._userService.user$;
        this.user = this._userService.userValue;

        // Initialize IDs from localStorage or user data
        this.institutionId = localStorage.getItem('institutionId') || '';
        this.currentProgramId = localStorage.getItem('currentProgramId') || '';
        
        // Load programs first
        this.loadPrograms();
        this.initializeComponent();
        
        // Load API data
        this.loadAllApiData();
        
        this.initStaticData();
        
        
        this.exams = this.generateMockExams(25);
        this.examsXkorin = this.generateMockExams(50);
        this.totalAmount = this.exams.reduce((sum, item) => sum + item.amount, 0);
        this.totalAmountXkorin = this.examsXkorin.reduce((sum, item) => sum + item.amount, 0);
        
        
        this.renderChartAssessmentEvolution(this.exams);
        this.renderChartAssessmentEvolutionXkorin(this.examsXkorin);
        this.renderResourcesRatioChart();
        this.initResourcesBarChart();
        this.renderComparisonChart();
        
        
        if (!this.chartYAxisTicks || this.chartYAxisTicks.length === 0) {
            this.chartYAxisTicks = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
        }
        
        this.cdr.detectChanges();
    }

    /**
     * Load all API data
     */
    loadAllApiData(): void {
        // Load program-related data
        if (this.currentProgramId) {
            this.loadDemographicStats();
            this.loadPhasesWithSteps();
            this.loadProgramParticipantsByPhaseAndStep();
            this.loadAllocatedToEstimatedRatio();
        }
        
        this.loadActiveProgramCount();
        
        // Load participant-related data
        if (this.institutionId) {
            this.loadParticipantsByInstitution();
            this.loadParticipantCountEvolution();
            this.loadParticipantSelectionRate();
            this.loadParticipantGrowthRate();
            this.loadSelectedParticipantsCount();
            this.loadSelectionRateComparison();
            this.loadParticipantsByPhase();
            this.loadParticipantEvolutionStatus();
        }
        
        this.loadGlobalParticipantSelectionRate();
    }

    /**
     * Load programs for the institution
     */
    loadPrograms(): void {
        if (!this.institutionId) {
            return;
        }

        this.isLoadingPrograms = true;
        this._programService.getProgramsByInstitutionIdWithoutPagination(this.institutionId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (programs) => {
                    this.programs = programs || [];
                    this.isLoadingPrograms = false;
                    
                    // Calculate active programs count
                    this.calculateActivePrograms();
                    
                    // Select first program by default for all sections
                    if (this.programs.length > 0) {
                        this.selectedProgramForResourcesRatio = this.programs[0];
                        this.selectedProgramIdForResourcesRatio = this.programs[0]._id;
                        
                        // Load resource ratios evolution for the first program
                        this.loadResourceRatiosEvolution(this.programs[0]._id);
                        
                        this.selectedProgramForJourney = this.programs[0];
                        this.selectedProgramIdForJourney = this.programs[0]._id;
                        
                                  this.onProgramSelectionForProgressionTunnel(this.programs[0]);
                        
                        this.selectedProgramForComparison = this.programs[0];
                        this.selectedProgramIdForComparison = this.programs[0]._id;
                        
                        // Load comparison data for the first program
                        this.loadParticipantEvolutionByProgram();
                    }
                    
                    this.cdr.detectChanges();
                },
                error: (error) => {
                    this.isLoadingPrograms = false;
                    this.cdr.detectChanges();
                }
            });
    }

    /**
     * Calculate the number of active programs based on their status
     * Active programs are those with status "Open" or "In progress"
     */
    calculateActivePrograms(): void {
        if (!this.programs || this.programs.length === 0) {
            this.activePrograms = 0;
            return;
        }

        this.activePrograms = this.programs.filter(program => {
            const status = program.status?.toLowerCase();
            return status === 'open' || status === 'in progress';
        }).length;
    }

    /**
     * Handle program selection for Resources to Needs Ratio section
     */
    onProgramSelectionForResourcesRatio(program: Program): void {
        this.selectedProgramForResourcesRatio = program;
        this.selectedProgramIdForResourcesRatio = program._id;
        this.loadProgramResourceRatios(program._id);
        this.loadResourceRatiosEvolution(program._id);
    }

    /**
     * Handle program selection for Program Journey section
     
    onProgramSelectionForJourney(program: Program): void {
        this.selectedProgramForJourney = program;
        this.selectedProgramIdForJourney = program._id;
        
        // Load participants by phase data for the selected program
        this.loadParticipantsByPhaseForProgram(program._id);
        
        // Trigger change detection to update the display
        this.cdr.detectChanges();
    }*/

    /**
     * Handle program selection for Progression Tunnel section
     */
    onProgramSelectionForProgressionTunnel(program: Program): void {
        this.selectedProgramForProgressionTunnel = program;
        this.selectedProgramIdForProgressionTunnel = program._id;
    
    // Reset phase and step selections when program changes
    this.selectedPhaseForProgressionTunnel = null;
    this.selectedStepForProgressionTunnel = null;
    this.availableStepsForProgressionTunnel = [];
    
    // Load participants data for the selected program
    this.loadParticipantsByPhaseForProgram(program._id);
  }

  /**
   * Handle phase selection for Progression Tunnel section
   */
  onPhaseSelectionForProgressionTunnel(phase: PhaseStatistics | null): void {
    this.selectedPhaseForProgressionTunnel = phase;
    this.selectedStepForProgressionTunnel = null;
    
    if (phase) {
      this.availableStepsForProgressionTunnel = phase.steps || [];
    } else {
      this.availableStepsForProgressionTunnel = [];
    }
    
    // Update the displayed data based on the selected phase
    this.updateProgressionTunnelDisplay();
  }

  /**
   * Handle step selection for Progression Tunnel section
   */
  onStepSelectionForProgressionTunnel(step: StepStatistics | null): void {
    this.selectedStepForProgressionTunnel = step;
    
    // Update the displayed data based on the selected step
    this.updateProgressionTunnelDisplay();
  }

  /**
   * Load participants by phase for the selected program
   */
  private loadParticipantsByPhaseForProgram(programId: string): void {
    this._participantService.getParticipantsByPhaseForProgram(programId)
      .subscribe({
        next: (response: ParticipantsByPhaseResponse) => {
          this.rawParticipantsByPhaseData = response;
          this.availablePhasesForProgressionTunnel = response.data || [];
          this.updateProgressionTunnelDisplay();
        },
        error: (error) => {
          this.rawParticipantsByPhaseData = null;
          this.availablePhasesForProgressionTunnel = [];
          this.updateProgressionTunnelDisplay();
        }
      });
  }

  /**
   * Update the progression tunnel display based on current filters
   */
  private updateProgressionTunnelDisplay(): void {
    if (!this.rawParticipantsByPhaseData) {
      this.progressionTunnel = { statusCounts: [], data: [], maxCount: 0 };
      return;
    }

    let filteredData: any = { data: [] };

    if (this.selectedStepForProgressionTunnel) {
      // Show data for the selected step - create a structure with one phase containing the selected step
      const phaseWithSelectedStep = this.availablePhasesForProgressionTunnel.find(
        phase => phase.steps && phase.steps.some(step => step.stepId === this.selectedStepForProgressionTunnel?.stepId)
      );
      
      if (phaseWithSelectedStep) {
        filteredData.data = [{
          ...phaseWithSelectedStep,
          steps: [this.selectedStepForProgressionTunnel]
        }];
      }
    } else if (this.selectedPhaseForProgressionTunnel) {
      // Show data for the selected phase
      filteredData.data = [this.selectedPhaseForProgressionTunnel];
    } else {
      // Show data for all phases
      filteredData = this.rawParticipantsByPhaseData;
    }

    this.calculateProgressionTunnelData(filteredData);
  }

  ngOnChanges(changes: SimpleChanges) {
    this.initializeComponent();
  }

  private initializeComponent() {
    // Utilise les données d'entrée si disponibles, sinon utilise les données statiques
    const dataToUse = this.diagramPhases && this.diagramPhases.length > 0 
      ? this.diagramPhases 
      : this.staticData;
    
    console.log('Data to use:', dataToUse);
    this.transformData(dataToUse);
    this.calculateDimensions();
    this.calculateStatistics();
  }

  private transformData(phaseData: PhaseData[]) {
    this.pyramidData = phaseData.map((phase, index) => {
      const admitted = phase.admitted || 0;
      const total = phase.total || 0;
      const rejected = Math.max(0, total - admitted);
      
      const data = {
        phase: phase.label || `Phase ${index + 1}`,
        admitted: admitted,
        rejected: rejected,
        total: total,
        admittedPercentage: total > 0 ? Math.round((admitted / total) * 100) : 0,
        rejectedPercentage: total > 0 ? Math.round((rejected / total) * 100) : 0
      };
      
      console.log(`Phase ${index + 1}:`, data);
      return data;
    });
    
    console.log('Transformed pyramidData:', this.pyramidData);
  }

  private calculateDimensions() {
    if (this.pyramidData.length === 0) {
      console.log('No pyramid data available');
      return;
    }

    this.svgHeight = this.paddingTop + this.paddingBottom + 
                    (this.pyramidData.length * this.barSpacing) + 50;
    this.centerX = this.svgWidth / 2;
    
    // Calculer la valeur maximale pour l'échelle
    const maxAdmitted = Math.max(...this.pyramidData.map(p => p.admitted));
    const maxRejected = Math.max(...this.pyramidData.map(p => p.rejected));
    this.maxValue = Math.max(maxAdmitted, maxRejected, 100);
    
    console.log('Max values - Admitted:', maxAdmitted, 'Rejected:', maxRejected, 'Overall Max:', this.maxValue);
    
    // Calculer l'échelle pour que les barres s'adaptent à la largeur disponible
    const maxBarWidth = (this.svgWidth - this.paddingLeft - this.paddingRight) / 2 - 60;
    this.scale = this.maxValue > 0 ? maxBarWidth / this.maxValue : 1;
    
    console.log('SVG dimensions:', {
      width: this.svgWidth,
      height: this.svgHeight,
      centerX: this.centerX,
      maxBarWidth: maxBarWidth,
      scale: this.scale
    });
  }

  private calculateStatistics() {
    this.totalParticipants = this.pyramidData.reduce((sum, data) => sum + data.total, 0);
    this.totalAdmitted = this.pyramidData.reduce((sum, data) => sum + data.admitted, 0);
    this.totalRejected = this.pyramidData.reduce((sum, data) => sum + data.rejected, 0);
    
    console.log('Statistics:', {
      totalParticipants: this.totalParticipants,
      totalAdmitted: this.totalAdmitted,
      totalRejected: this.totalRejected
    });
  }


  getBarWidth(value: number): number {
    const width = Math.max(5, value * this.scale);
    return width;
  }

  getBarY(index: number): number {
    return this.paddingTop + (index * this.barSpacing);
  }

  getLeftBarX(admittedWidth: number): number {
    return this.centerX - admittedWidth;
  }

  getRightBarX(): number {
    return this.centerX;
  }

  getLeftValueX(admittedWidth: number): number {
    return this.centerX - admittedWidth - 15;
  }

  getRightValueX(rejectedWidth: number): number {
    return this.centerX + rejectedWidth + 15;
  }

  getLeftPercentageX(admittedWidth: number): number {
    return this.centerX - (admittedWidth / 2);
  }

  getRightPercentageX(rejectedWidth: number): number {
    return this.centerX + (rejectedWidth / 2);
  }

  getTextY(index: number): number {
    return this.getBarY(index) + (this.barHeight / 2) + 5;
  }

  getLabelY(index: number): number {
    return this.getBarY(index) + this.barHeight + 25;
  }

  shouldShowPercentage(value: number): boolean {
    const barWidth = this.getBarWidth(value);
    return value > 0 && barWidth > 40;
  }

  onBarClick(type: 'admitted' | 'rejected', data: PyramidData, event: MouseEvent) {
    event.preventDefault();
    console.log(`Clicked on ${type} for phase ${data.phase}:`, {
      phase: data.phase,
      type: type,
      value: type === 'admitted' ? data.admitted : data.rejected,
      percentage: type === 'admitted' ? data.admittedPercentage : data.rejectedPercentage
    });
  }

  onProgramSelectionForJourney(program: any) {
    console.log('Program selected for journey:', program);
    this.selectedProgramForJourney = program;
  }

  // Méthode de debug
  debugData(): void {
    console.log('=== DEBUG DATA ===');
    console.log('Input diagramPhases:', this.diagramPhases);
    console.log('Static data:', this.staticData);
    console.log('Pyramid Data:', this.pyramidData);
    console.log('SVG Dimensions:', {
      width: this.svgWidth,
      height: this.svgHeight,
      centerX: this.centerX,
      maxValue: this.maxValue,
      scale: this.scale
    });
    console.log('Has data:', this.pyramidData.length > 0);
  }

  // Force l'utilisation des données statiques (pour test)
  useStaticData(): void {
    this.diagramPhases = [];
    this.initializeComponent();
  }


    /**
     * Handle program selection for Comparison section
     */
    onProgramSelectionForComparison(program: Program): void {
        this.selectedProgramForComparison = program;
        this.selectedProgramIdForComparison = program._id;
        this.loadParticipantEvolutionByProgram();
    }

    /**
     * Handle status selection for Comparison section (first status)
     */
    onStatusSelectionForComparison1(status: string): void {
        this.selectedStatusForComparison1 = status;
        this.updateComparisonChart();
    }

    /**
     * Handle status selection for Comparison section (second status)
     */
    onStatusSelectionForComparison2(status: string): void {
        this.selectedStatusForComparison2 = status;
        this.updateComparisonChart();
    }

    /**
     * Get status label by key
     */
    getStatusLabel(statusKey: string): string {
        const status = this.availableStatuses.find(s => s.key === statusKey);
        return status ? status.label : statusKey;
    }

    /**
     * Initialize geolocation functionality
     */
    initializeGeolocation(): void {
        this.getCurrentUserLocation();
        this.extractAvailableLocations();
    }

    /**
     * Get current user location
     */
    getCurrentUserLocation(): void {
        if (navigator.geolocation) {
            this.isLoadingLocation = true;
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.currentUserLocation = {
                        name: 'Ma position actuelle',
                        coordinates: {
                            type: 'Point',
                            coordinates: [position.coords.longitude, position.coords.latitude]
                        }
                    };
                    this.isLoadingLocation = false;
                    this.cdr.detectChanges();
                },
                (error) => {
                    this.isLoadingLocation = false;
                    this.cdr.detectChanges();
                }
            );
        } else {
        }
    }

    /**
     * Extract available locations from programs
     */
    extractAvailableLocations(): void {
        const locationMap = new Map<string, LocationData>();
        
        // Add current user location if available
        if (this.currentUserLocation) {
            locationMap.set('current-location', this.currentUserLocation);
        }
        
        // Extract unique locations from programs
        this.programs.forEach(program => {
            const programWithLocation = program as ProgramWithLocation;
            if (programWithLocation.location && programWithLocation.location.name) {
                const locationKey = programWithLocation.location.name;
                if (!locationMap.has(locationKey)) {
                    locationMap.set(locationKey, programWithLocation.location);
                }
            }
        });
        
        this.availableLocations = Array.from(locationMap.values());
    }

    /**
     * Handle location selection for filtering
     */
    onLocationSelection(location: LocationData): void {
        this.selectedLocation = location;
        this.isLocationFilterActive = true;
        this.filterProgramsByLocation();
    }

    /**
     * Filter programs by selected location
     */
    filterProgramsByLocation(): void {
        if (!this.selectedLocation || !this.isLocationFilterActive) {
            this.filteredProgramsByLocation = [...this.programs];
            // Recalculate active programs when filter is cleared
            this.calculateActivePrograms();
            return;
        }

        this.filteredProgramsByLocation = this.programs.filter(program => {
            const programWithLocation = program as ProgramWithLocation;
            
            if (!programWithLocation.location) {
                return false;
            }

            // If it's current location, calculate distance
            if (this.selectedLocation === this.currentUserLocation && 
                this.currentUserLocation?.coordinates && 
                programWithLocation.location.coordinates) {
                
                const distance = this.calculateDistance(
                    this.currentUserLocation.coordinates.coordinates,
                    programWithLocation.location.coordinates.coordinates
                );
                
                // Filter programs within 50km radius
                return distance <= 50;
            }

            // Filter by location name
            return programWithLocation.location.name === this.selectedLocation?.name;
        });

        // Recalculate active programs based on filtered programs
        this.calculateActiveProgramsFromFiltered();
    }

    /**
     * Calculate active programs from filtered programs (when location filter is active)
     */
    calculateActiveProgramsFromFiltered(): void {
        if (!this.filteredProgramsByLocation || this.filteredProgramsByLocation.length === 0) {
            this.activePrograms = 0;
            return;
        }

        this.activePrograms = this.filteredProgramsByLocation.filter(program => {
            const status = program.status?.toLowerCase();
            return status === 'open' || status === 'in progress';
        }).length;
    }

    /**
     * Calculate distance between two coordinates (in km)
     */
    calculateDistance(coord1: [number, number], coord2: [number, number]): number {
        const [lon1, lat1] = coord1;
        const [lon2, lat2] = coord2;

        const R = 6371; // Earth's radius in km
        const dLat = this.degreesToRadians(lat2 - lat1);
        const dLon = this.degreesToRadians(lon2 - lon1);

        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(this.degreesToRadians(lat1)) * Math.cos(this.degreesToRadians(lat2)) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    /**
     * Convert degrees to radians
     */
    degreesToRadians(degrees: number): number {
        return degrees * (Math.PI / 180);
    }

    /**
     * Clear location filter
     */
    clearLocationFilter(): void {
        this.selectedLocation = null;
        this.isLocationFilterActive = false;
        this.filteredProgramsByLocation = [...this.programs];
        // Recalculate active programs when filter is cleared
        this.calculateActivePrograms();
    }

    /**
     * Get programs list based on location filter
     */
    getProgramsForSelection(): Program[] {
        return this.isLocationFilterActive ? this.filteredProgramsByLocation : this.programs;
    }

    /**
     * Load demographic stats
     */
    loadDemographicStats(): void {
        this.isLoadingDemographicStats = true;
        this._programService.getDemographicStats(this.currentProgramId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.demographicStats = data;
                    this.isLoadingDemographicStats = false;
                },
                error: (error) => {
                    this.isLoadingDemographicStats = false;
                }
            });
    }

    /**
     * Load phases with steps
     */
    loadPhasesWithSteps(): void {
        this.isLoadingPhasesWithSteps = true;
        this._programService.getPhasesWithStepsByProgramId(this.currentProgramId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.phasesWithSteps = data;
                    this.isLoadingPhasesWithSteps = false;
                },
                error: (error) => {
                    this.isLoadingPhasesWithSteps = false;
                }
            });
    }

    /**
     * Load program participants by phase and step
     */
    loadProgramParticipantsByPhaseAndStep(): void {
        this.isLoadingProgramParticipants = true;
        this._programService.getProgramParticipantsByPhaseAndStep(this.currentProgramId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.programParticipantsByPhaseAndStep = data;
                    this.isLoadingProgramParticipants = false;
                },
                error: (error) => {
                    this.isLoadingProgramParticipants = false;
                }
            });
    }

    /**
     * Load allocated to estimated ratio
     */
    loadAllocatedToEstimatedRatio(): void {
        this.isLoadingAllocatedRatio = true;
        this._programService.getAllocatedToEstimatedRatio(this.currentProgramId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.allocatedToEstimatedRatio = data;
                    this.isLoadingAllocatedRatio = false;
                },
                error: (error) => {
                    this.isLoadingAllocatedRatio = false;
                }
            });
    }

    /**
     * Load active program count
     */
    loadActiveProgramCount(): void {
        this.isLoadingActiveProgramCount = true;
        this._programService.getActiveProgramCount()
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.activeProgramCount = data;
                    this.isLoadingActiveProgramCount = false;
                },
                error: (error) => {
                    this.isLoadingActiveProgramCount = false;
                }
            });
    }

    /**
     * Load participants by institution
     */
    loadParticipantsByInstitution(): void {
        this.isLoadingParticipantsByInstitution = true;
        this._participantService.getParticipantsByInstitution(this.institutionId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.participantsByInstitution = data;
                    this.isLoadingParticipantsByInstitution = false;
                },
                error: (error) => {
                    this.isLoadingParticipantsByInstitution = false;
                }
            });
    }

    /**
     * Load participant count evolution
     */
    loadParticipantCountEvolution(): void {
        this.isLoadingParticipantEvolution = true;
        this._participantService.getParticipantCountEvolution(this.institutionId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.participantCountEvolution = data;
                    this.isLoadingParticipantEvolution = false;
                },
                error: (error) => {
                    this.isLoadingParticipantEvolution = false;
                }
            });
    }

    /**
     * Load participant evolution by program for comparison
     */
    loadParticipantEvolutionByProgram(): void {
        if (!this.selectedProgramIdForComparison) {
            return;
        }

        this.isLoadingParticipantEvolutionByProgram = true;
        this._participantService.getParticipantCountEvolutionByProgram(this.selectedProgramIdForComparison)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (response) => {
                    this.participantEvolutionByProgram = response.data;
                    this.isLoadingParticipantEvolutionByProgram = false;
                    this.updateComparisonChart();
                    this.cdr.detectChanges();
                },
                error: (error) => {
                    this.isLoadingParticipantEvolutionByProgram = false;
                    this.cdr.detectChanges();
                }
            });
    }

    /**
     * Load participant selection rate
     */
    loadParticipantSelectionRate(): void {
        this.isLoadingSelectionRate = true;
        this._participantService.getParticipantSelectionRate(this.institutionId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.participantSelectionRateData = data;
                    this.isLoadingSelectionRate = false;
                },
                error: (error) => {
                    this.isLoadingSelectionRate = false;
                }
            });
    }

    /**
     * Load global participant selection rate
     */
    loadGlobalParticipantSelectionRate(): void {
        this.isLoadingSelectionRate = true;
        this._participantService.getGlobalParticipantSelectionRate()
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.globalParticipantSelectionRate = data;
                    this.isLoadingSelectionRate = false;
                    this.cdr.detectChanges();
                },
                error: (error) => {
                    this.isLoadingSelectionRate = false;
                    
                }
            });
    }

    /**
     * Load participant growth rate
     */
    loadParticipantGrowthRate(): void {
        this.isLoadingGrowthRate = true;
        this._participantService.getParticipantGrowthRate(this.institutionId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.participantGrowthRateData = data;
                    this.isLoadingGrowthRate = false;
                },
                error: (error) => {
                    this.isLoadingGrowthRate = false;
                }
            });
    }

    /**
     * Load selected participants count
     */
    loadSelectedParticipantsCount(): void {
        this.isLoadingSelectedParticipants = true;
        this._participantService.getSelectedParticipantsCount(this.institutionId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.selectedParticipantsCountData = data;
                    this.isLoadingSelectedParticipants = false;
                },
                error: (error) => {
                    this.isLoadingSelectedParticipants = false;
                }
            });
    }

    /**
     * Load selection rate comparison
     */
    loadSelectionRateComparison(): void {
        this.isLoadingSelectionComparison = true;
        this._participantService.getSelectionRateComparison(this.institutionId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.selectionRateComparisonData = data;
                    this.isLoadingSelectionComparison = false;
                },
                error: (error) => {
                    this.isLoadingSelectionComparison = false;
                }
            });
    }

    /**
     * Load participants by phase
     */
    loadParticipantsByPhase(): void {
        this.isLoadingParticipantsByPhase = true;
        this._participantService.getParticipantsByPhase(this.institutionId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.participantsByPhaseData = data;
                    this.processParticipantsByPhaseData(data);
                    this.isLoadingParticipantsByPhase = false;
                    this.cdr.detectChanges();
                },
                error: (error) => {
                    this.isLoadingParticipantsByPhase = false;
                }
            });
    }

    /**
     * Process participants by phase data and calculate journey phases
     */
    processParticipantsByPhaseData(data: any): void {
        if (!data || !data.data) return;

        const phases = data.data;
        this.journeyPhases = [];

        // Sort phases by reverse order (Phase 4, 3, 2, 1) to match the UI
        const sortedPhases = [...phases].reverse();

        let totalInitialCandidates = 0;
        let totalFinalCompleted = 0;

        sortedPhases.forEach((phase: any, index: number) => {
            // Calculate counts for each status type from steps
            let completedCount = 0;
            let lockedCount = 0;
            let inProgressCount = 0;

            // Sum up counts from all steps for each status
            phase.steps.forEach((step: any) => {
                step.statuses.forEach((status: any) => {
                    switch (status.status) {
                        case 'Completed':
                            completedCount += status.count;
                            break;
                        case 'Locked':
                            lockedCount += status.count;
                            break;
                        case 'In Progress':
                            inProgressCount += status.count;
                            break;
                    }
                });
            });

            // Also add phase-level status counts if available
            if (phase.statuses) {
                phase.statuses.forEach((status: any) => {
                    switch (status.status) {
                        case 'Completed':
                            completedCount += status.count;
                            break;
                        case 'Locked':
                            lockedCount += status.count;
                            break;
                        case 'Current Phase':
                            inProgressCount += status.count;
                            break;
                    }
                });
            }

            // Calculate total for this phase
            const totalForPhase = completedCount + lockedCount + inProgressCount;
            
            // Store for first phase (initial candidates)
            if (index === sortedPhases.length - 1) {
                totalInitialCandidates = totalForPhase;
            }
            
            // Store for last phase (final completed)
            if (index === 0) {
                totalFinalCompleted = completedCount;
            }

            this.journeyPhases.push({
                name: this.getPhaseDisplayName(phase.phaseName),
                phaseName: phase.phaseName,
                admitted: completedCount,        // Completed
                notAdmitted: lockedCount,        // Locked 
                leave: inProgressCount,          // In Progress
                admittedPercentage: totalForPhase > 0 ? Math.round((completedCount / totalForPhase) * 100) : 0,
                totalCandidates: totalForPhase
            });
        });

        // Calculate phase statistics for the right panel
        this.calculatePhaseStats(totalInitialCandidates, totalFinalCompleted);
        
        // Prepare diagram phases for the pyramid visualization
        this.prepareDiagramPhases();
        
        // Calculate progression tunnel data
        this.calculateProgressionTunnelData(data);
    }

    /**
     * Get display name for phase
     */
    getPhaseDisplayName(phaseName: string): string {
        const phaseMap: { [key: string]: string } = {
            'Identification of the Beneficiaries': 'Phase 1',
            'Pre Financing Support': 'Phase 2', 
            'Financing Support': 'Phase 3',
            'Post Financing Support': 'Phase 4'
        };
        
        return phaseMap[phaseName] || phaseName;
    }

    /**
     * Calculate phase statistics for the pathway section
     */
    calculatePhaseStats(totalInitial: number, totalFinal: number): void {
        if (this.journeyPhases.length === 0) return;

        // Find phases by their display names
        const phase1 = this.journeyPhases.find(p => p.name === 'Phase 1');
        const phase2 = this.journeyPhases.find(p => p.name === 'Phase 2');
        const phase3 = this.journeyPhases.find(p => p.name === 'Phase 3');
        const phase4 = this.journeyPhases.find(p => p.name === 'Phase 4');

        this.phaseStats = {
            phase1: {
                admitted: phase1?.admitted ?? 0,
                percentage: phase1?.admittedPercentage ?? 0,
                total: phase1?.totalCandidates ?? 0
            },
            phase2: {
                admitted: phase2?.admitted ?? 0,
                percentage: phase2?.admittedPercentage ?? 0,
                total: phase2?.totalCandidates ?? 0
            },
            phase3: {
                admitted: phase3?.admitted ?? 0,
                percentage: phase3?.admittedPercentage ?? 0,
                total: phase3?.totalCandidates ?? 0
            },
            phase4: {
                admitted: phase4?.admitted ?? 0,
                percentage: phase4?.admittedPercentage ?? 0,
                total: phase4?.totalCandidates ?? 0
            },
            totalInitialCandidates: totalInitial,
            totalFinalCompleted: totalFinal,
            finalCompletionPercentage: totalInitial > 0 ? Math.round((totalFinal / totalInitial) * 100) : 0,
            totalNotCompleted: totalInitial - totalFinal,
            totalNotCompletedPercentage: totalInitial > 0 ? Math.round(((totalInitial - totalFinal) / totalInitial) * 100) : 0
        };
    }

    prepareDiagramPhases(): void {
        const p = this.phaseStats;
        this.diagramPhases = [
            { label: 'Phase 1', admitted: p.phase1.admitted, total: p.phase1.total },
            { label: 'Phase 2', admitted: p.phase2.admitted, total: p.phase2.total },
            { label: 'Phase 3', admitted: p.phase3.admitted, total: p.phase3.total },
            { label: 'Phase 4', admitted: p.phase4.admitted, total: p.phase4.total }
        ];

        const maxVal = Math.max(...this.diagramPhases.map(d => Math.max(d.admitted, d.total)));
        const halfWidth = (this.svgWidth / 2) - 100;
        this.scale = maxVal > 0 ? halfWidth / maxVal : 1;
        this.svgHeight = this.diagramPhases.length + this.paddingTop;
    }


    /**
     * Calculate progression tunnel data from API response
     */
    calculateProgressionTunnelData(data: any): void {
        if (!data || !data.data) return;

        const phases = data.data;
        const statusTotals: { [key: string]: number } = {};

        // Collect all unique status types and their totals
        phases.forEach((phase: any) => {
            // Add phase-level status counts
            if (phase.statuses) {
                phase.statuses.forEach((status: any) => {
                    if (!statusTotals[status.status]) {
                        statusTotals[status.status] = 0;
                    }
                    statusTotals[status.status] += status.count;
                });
            }

            // Add step-level status counts
            if (phase.steps) {
                phase.steps.forEach((step: any) => {
                    if (step.statuses) {
                        step.statuses.forEach((status: any) => {
                            if (!statusTotals[status.status]) {
                                statusTotals[status.status] = 0;
                            }
                            statusTotals[status.status] += status.count;
                        });
                    }
                });
            }
        });

        // Convert to array format for easier template usage
        const statusCountsArray = Object.keys(statusTotals).map(statusKey => ({
            status: statusKey,
            count: statusTotals[statusKey],
            displayName: this.getStatusDisplayName(statusKey)
        }));

        // Sort by count (descending) to show most significant statuses first
        statusCountsArray.sort((a, b) => b.count - a.count);

        // Take up to 5 statuses for the tunnel visualization
        const topStatuses = statusCountsArray.slice(0, Math.min(5, statusCountsArray.length));

        // Calculate total participants
        const totalParticipants = Object.values(statusTotals).reduce((sum: number, count: number) => sum + count, 0);

        // Ensure we have at least one status to avoid errors
        const maxCount = topStatuses.length > 0 ? Math.max(...topStatuses.map(s => s.count)) : 0;

        this.progressionTunnel = {
            statusCounts: topStatuses,
            totalParticipants: totalParticipants,
            maxCount: maxCount
        };
    }

    /**
     * Get display name for status
     */
    getStatusDisplayName(status: string): string {
        const statusMap: { [key: string]: string } = {
            'No Start': 'No Start',
            'In Progress': 'In Progress',
            'Completed': 'Completed',
            'Locked': 'Locked',
            'Current Phase': 'Current Phase'
        };
        
        return statusMap[status] || status;
    }

    /**
     * Get color for status in tunnel
     */
    getStatusColor(index: number): string {
        const colors = [
            '#ECF6FF', // lightest blue
            '#C6E4FD', // light blue  
            '#2B78E4', // medium blue
            '#1C4494', // dark blue
            '#0B1A55'  // darkest blue
        ];
        
        return colors[index] || '#ECF6FF';
    }

    /**
     * Calculate width percentage for tunnel section
     */
    getTunnelWidthPercentage(count: number): number {
        if (!this.progressionTunnel.maxCount || this.progressionTunnel.maxCount === 0) return 0;
        return Math.max(5, (count / this.progressionTunnel.maxCount) * 100); // Minimum 5% width for visibility
    }

    /**
     * Load participant evolution status
     */
    loadParticipantEvolutionStatus(): void {
        this.isLoadingEvolutionStatus = true;
        this._participantService.getParticipantEvolutionStatus(this.institutionId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.participantEvolutionStatusData = data;
                    this.isLoadingEvolutionStatus = false;
                },
                error: (error) => {
                    this.isLoadingEvolutionStatus = false;
                }
            });
    }

    /**
     * Load program resource ratios
     */
    loadProgramResourceRatios(programId: string): void {
        if (!programId) return;
        
        this.isLoadingProgramResourceRatios = true;
        this._resourceInstitutionService.getProgramResourceRatios(programId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (response) => {
                    if (response.success && response.data) {
                        this.programResourceRatios = response.data;
                        this.updateResourceRatiosDisplay();
                    }
                    this.isLoadingProgramResourceRatios = false;
                    this.cdr.detectChanges();
                },
                error: (error) => {
                    
                    this.isLoadingProgramResourceRatios = false;
                    this.cdr.detectChanges();
                }
            });
    }

    /**
     * Load resource ratios evolution for chart
     */
    loadResourceRatiosEvolution(programId: string): void {
        if (!programId) return;
        
        this.isLoadingResourceRatiosEvolution = true;
        this._resourceInstitutionService.getResourceRatiosEvolution(programId)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (response) => {
                    if (response.success && response.data) {
                        this.resourceRatiosEvolution = response.data;
                        this.updateResourcesRatioChart();
                    }
                    this.isLoadingResourceRatiosEvolution = false;
                    this.cdr.detectChanges();
                },
                error: (error) => {
                    this.isLoadingResourceRatiosEvolution = false;
                    this.cdr.detectChanges();
                }
            });
    }

    /**
     * Update resource ratios display values
     */
    updateResourceRatiosDisplay(): void {
        if (!this.programResourceRatios) return;

        const data = this.programResourceRatios;
        
        // Update first ratio: Allocated Resources / Estimated Needs Ratio
        this.resourcesRatio = data.allowedToEstimatedRatio || 0;
        this.resourcesRatioPercentage = ((this.resourcesRatio * 100) || 0).toFixed(1) + '%';
        
        // Update second ratio: Allocated Resources / Audited Resources Ratio
        this.allocatedToAuditedRatio = data.allowedToAuditedRatio || 0;
        this.allocatedToAuditedRatioPercentage = ((this.allocatedToAuditedRatio * 100) || 0).toFixed(1) + '%';
        
        // Update totals
        this.allocatedResources = data.totalAllowed || 0;
        this.estimatedNeeds = data.totalEstimated || 0;
        this.auditedResources = data.totalAudited || 0;
        
        // Calculate coverage percentage for analysis
        if (this.estimatedNeeds > 0) {
            this.resourceCoverage = ((this.allocatedResources / this.estimatedNeeds) * 100);
        } else {
            this.resourceCoverage = 0;
        }
        
        // Update bar chart
        this.updateResourcesBarChart();
    }

    /**
     * Initialize resources bar chart
     */
    initResourcesBarChart(): void {
        this.resourcesBarChartOptions = {
            chart: {
                type: 'bar',
                height: 320,
                toolbar: {
                    show: false
                },
                animations: {
                    enabled: true,
                    easing: 'easeinout',
                    speed: 800
                }
            },
            plotOptions: {
                bar: {
                    horizontal: false,
                    columnWidth: '55%',
                    borderRadius: 4,
                    dataLabels: {
                        position: 'top'
                    }
                }
            },
            dataLabels: {
                enabled: true,
                offsetY: -20,
                style: {
                    fontSize: '12px',
                    colors: ['#304758']
                },
                formatter: function (val: any) {
                    return val.toLocaleString();
                }
            },
            stroke: {
                show: true,
                width: 2,
                colors: ['transparent']
            },
            xaxis: {
                categories: ['Allocated Resources', 'Audited Resources', 'Estimated Needs'],
                axisBorder: {
                    show: false
                },
                axisTicks: {
                    show: false
                },
                labels: {
                    style: {
                        colors: '#64748B',
                        fontSize: '12px'
                    }
                }
            },
            yaxis: {
                title: {
                    text: 'Amount',
                    style: {
                        color: '#64748B',
                        fontSize: '12px'
                    }
                },
                labels: {
                    style: {
                        colors: '#64748B',
                        fontSize: '11px'
                    },
                    formatter: function (val: any) {
                        return val.toLocaleString();
                    }
                }
            },
            fill: {
                opacity: 1
            },
            tooltip: {
                y: {
                    formatter: function (val: any, opts: any) {
                        const category = opts.w.globals.categoryLabels[opts.dataPointIndex];
                        return category + ': ' + val.toLocaleString();
                    }
                }
            },
            grid: {
                show: true,
                borderColor: '#E2E8F0',
                strokeDashArray: 3,
                xaxis: {
                    lines: {
                        show: false
                    }
                }
            },
            colors: ['#4F46E5', '#10B981', '#F59E0B']
        };
        
        this.updateResourcesBarChart();
    }

    /**
     * Update resources bar chart data
     */
    updateResourcesBarChart(): void {
        this.resourcesBarChartSeries = [{
            name: 'Resources',
            data: [
                this.allocatedResources,
                this.auditedResources,
                this.estimatedNeeds
            ]
        }];
    }

    initStaticData(): void { }
    
    
    generateMockExams(count: number): any[] {
        const exams = [];
        const currentYear = new Date().getFullYear();
        
        for (let i = 0; i < count; i++) {
            const randomMonth = Math.floor(Math.random() * 12);
            const randomDay = Math.floor(Math.random() * 28) + 1;
            const randomAmount = Math.floor(Math.random() * 5000) + 1000;
            
            exams.push({
                id: `exam-${i}`,
                title: `Examen ${i + 1}`,
                amount: randomAmount,
                createdAt: new Date(currentYear, randomMonth, randomDay).toISOString()
            });
        }
        
        return exams;
    }

    renderChartAssessmentEvolution(exams: any[]) {
        const examCountsByMonth = Array(12).fill(0);
        const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

        exams.forEach((item) => {
            const date = new Date(item.createdAt);
            const month = date.getMonth();
            examCountsByMonth[month]++;
        });

        this.examSeries = [
            {
                name: 'Nombre d\'examens',
                data: examCountsByMonth
            }
        ];

        this.examChartOptions = {
            chart: {
                type: 'line',
                height: 280,
                toolbar: {
                    show: false
                }
            },
            xaxis: {
                categories: monthNames,
            },
            yaxis: {
                min: 0,
            },
            stroke: {
                curve: 'smooth',
                width: 3
            },
            colors: ['#4bc0c0'],
            dataLabels: {
                enabled: false
            },
            tooltip: {
                theme: 'light',
                y: {
                    formatter: (value) => { return `${value} examens`; }
                }
            }
        };
    }

    renderChartAssessmentEvolutionXkorin(exams: any[]) {
        const examCountsByMonth = Array(12).fill(0);
        const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

        exams.forEach((item) => {
            const date = new Date(item.createdAt);
            const month = date.getMonth();
            examCountsByMonth[month]++;
        });

        this.examSeriesXkorin = [
            {
                name: 'Nombre d\'examens',
                data: examCountsByMonth
            }
        ];

        this.examChartOptionsXkorin = {
            chart: {
                type: 'line',
                height: 280,
                toolbar: {
                    show: false
                }
            },
            xaxis: {
                categories: monthNames,
            },
            yaxis: {
                min: 0,
            },
            stroke: {
                curve: 'smooth',
                width: 3
            },
            colors: ['#4bc0c0'],
            dataLabels: {
                enabled: false
            },
            tooltip: {
                theme: 'light',
                y: {
                    formatter: (value) => { return `${value} examens`; }
                }
            }
        };
    }
    
    
    /**
     * Update resources ratio chart with dynamic data
     */
    updateResourcesRatioChart(): void {
        if (!this.resourceRatiosEvolution || !this.resourceRatiosEvolution.evolution) {
            this.renderResourcesRatioChart(); // Fallback to static data
            return;
        }

        const evolution = this.resourceRatiosEvolution.evolution;
        const programData: number[] = [];
        const globalData: number[] = [];
        const categories: string[] = [];

        evolution.forEach((monthData: any) => {
            categories.push(monthData.month);
            // Convert ratio to percentage (multiply by 100)
            programData.push((monthData.programRatios.allowedToEstimatedRatio || 0) * 100);
            globalData.push((monthData.globalAverageRatios.allowedToEstimatedRatio || 0) * 100);
        });

        this.resourcesRatioSeries = [
            {
                name: this.selectedProgramForResourcesRatio?.name || 'Program selected',
                data: programData
            },
            {
                name: 'Xkorin Overall Average',
                data: globalData
            }
        ];

        // Update the resources ratio options with new categories
        this.resourcesRatioOptions = {
            ...this.resourcesRatioOptions,
            xaxis: {
                ...this.resourcesRatioOptions.xaxis,
                categories: categories
            }
        };
    }

    renderResourcesRatioChart(): void {
        this.resourcesRatioSeries = [
            {
                name: 'Entrepreneurship program',
                data: [5, 10, 15, 13, 22, 20, 28, 25, 42, 55, 48, 50]
            },
            {
                name: 'All Xkorin programs',
                data: [5, 8, 15, 18, 20, 18, 15, 25, 30, 40, 55, 62]
            }
        ];
        
        this.resourcesRatioOptions = {
            chart: {
                type: 'line',
                height: 320,
                fontFamily: 'inherit',
                toolbar: {
                    show: false
                },
                background: 'transparent',
                animations: {
                    enabled: false
                },
                parentHeightOffset: 0
            },
            grid: {
                show: true,
                borderColor: '#e2e8f0',
                strokeDashArray: 0,
                position: 'back',
                padding: {
                    top: 20,
                    right: 20,
                    bottom: 10,
                    left: 10
                },
                xaxis: {
                    lines: {
                        show: true
                    }
                },
                yaxis: {
                    lines: {
                        show: true
                    }
                }
            },
            xaxis: {
                type: 'category',
                categories: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
                position: 'bottom',
                axisBorder: {
                    show: true,
                    color: '#374151'
                },
                axisTicks: {
                    show: true,
                    color: '#374151'
                },
                crosshairs: {
                    show: false
                },
                labels: {
                    show: true,
                    style: {
                        fontSize: '11px',
                        fontWeight: 400,
                        colors: '#64748b'
                    },
                    offsetY: 5
                }
            },
            yaxis: {
                show: true,
                min: 0,
                max: 100,
                tickAmount: 10,
                forceNiceScale: true,
                axisBorder: {
                    show: true,
                    color: '#374151'
                },
                axisTicks: {
                    show: true,
                    color: '#374151'
                },
                crosshairs: {
                    show: false
                },
                labels: {
                    show: true,
                    style: {
                        fontSize: '11px',
                        fontWeight: 400,
                        colors: '#64748b'
                    },
                    offsetX: -5,
                    formatter: (value) => { return value.toFixed(0); }
                }
            },
            stroke: {
                curve: 'smooth',
                width: 3
            },
            colors: ['#4f46e5', '#22c55e'],
            legend: {
                show: false // We're using our own legend
            },
            markers: {
                size: 5,
                strokeWidth: 0,
                hover: {
                    size: 7
                }
            },
            dataLabels: {
                enabled: false
            },
            tooltip: {
                shared: true,
                intersect: false,
                theme: 'light',
                y: {
                    formatter: (value) => { return value.toFixed(1) + '%'; }
                }
            },

        };
    }
    
    
    /**
     * Update comparison chart with dynamic data
     */
    updateComparisonChart(): void {
        if (!this.participantEvolutionByProgram || !this.participantEvolutionByProgram.evolution) {
            this.renderComparisonChart(); // Fallback to static data
            return;
        }

        const evolution = this.participantEvolutionByProgram.evolution;
        const status1Data: number[] = [];
        const status2Data: number[] = [];
        const categories: string[] = [];

        evolution.forEach((periodData: any) => {
            categories.push(periodData.period);
            status1Data.push(periodData.byStatus[this.selectedStatusForComparison1] || 0);
            status2Data.push(periodData.byStatus[this.selectedStatusForComparison2] || 0);
        });

        this.comparisonSeries = [
            {
                name: this.getStatusLabel(this.selectedStatusForComparison1),
                data: status1Data
            },
            {
                name: this.getStatusLabel(this.selectedStatusForComparison2),
                data: status2Data
            }
        ];

        // Update the comparison options with new categories
        this.comparisonOptions = {
            ...this.comparisonOptions,
            xaxis: {
                ...this.comparisonOptions.xaxis,
                categories: categories
            }
        };
    }

    renderComparisonChart(): void {
        this.comparisonSeries = [
            {
                name: 'Registered Candidates',
                data: [3, 7, 30, 25, 35, 50, 75, 54, 60, 68, 79, 80]
            },
            {
                name: 'Inprogress candidates',
                data: [2, 3, 5, 10, 20, 12, 40, 45, 65, 92, 92, 92]
            }
        ];
        
        this.comparisonOptions = {
            chart: {
                type: 'line',
                height: 350,
                toolbar: {
                    show: false
                },
                zoom: {
                    enabled: false
                },
                animations: {
                    enabled: true,
                    easing: 'easeinout',
                    speed: 800
                }
            },
            colors: ['#6366F1', '#22C55E'],
            stroke: {
                curve: 'smooth',
                width: 3
            },
            grid: {
                show: true,
                borderColor: '#F3F4F6',
                strokeDashArray: 0,
                position: 'back',
                xaxis: {
                    lines: {
                        show: true
                    }
                },
                yaxis: {
                    lines: {
                        show: true
                    }
                },
                padding: {
                    top: 0,
                    right: 0,
                    bottom: 0,
                    left: 10
                },
            },
            xaxis: {
                categories: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
                labels: {
                    style: {
                        colors: '#64748B',
                        fontSize: '12px'
                    }
                },
                axisBorder: {
                    show: false
                },
                axisTicks: {
                    show: false
                }
            },
            yaxis: {
                min: 0,
                max: 100,
                tickAmount: 10,
                labels: {
                    style: {
                        colors: '#64748B',
                        fontSize: '12px'
                    },
                    formatter: (value) => { return value.toFixed(0); }
                }
            },
            legend: {
                show: false
            },
            dataLabels: {
                enabled: false
            },
            tooltip: {
                shared: true,
                intersect: false,
                theme: 'light',
                y: {
                    formatter: (value) => { return value.toFixed(0); }
                }
            },
            markers: {
                size: 5,
                strokeWidth: 0,
                hover: {
                    size: 7
                }
            }
        };
    }

    /**
     * On destroy
     */
    ngOnDestroy(): void {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Calculate bar width percentage for the chart based on maximum value across all phases
     */
    getBarWidthPercentage(value: number, referenceMax: number = 600): number {
        if (!this.journeyPhases || this.journeyPhases.length === 0) return 0;
        
        // Find the maximum total candidates across all phases to use as reference
        const maxTotalCandidates = Math.max(...this.journeyPhases.map(p => p.totalCandidates));
        const actualMax = Math.max(maxTotalCandidates, referenceMax);
        
        if (actualMax === 0) return 0;
        return Math.min(100, (value / actualMax) * 100);
    }

    /**
     * Get dynamic X-axis values based on the maximum candidates count
     */
    getXAxisValues(): number[] {
        if (!this.journeyPhases || this.journeyPhases.length === 0) {
            return [0, 150, 300, 450, 600];
        }
        
        const maxTotalCandidates = Math.max(...this.journeyPhases.map(p => p.totalCandidates));
        const roundedMax = Math.ceil(maxTotalCandidates / 100) * 100; // Round up to nearest 100
        const step = roundedMax / 4;
        
        return [0, step, step * 2, step * 3, roundedMax];
    }

    /**
     * Get color class for change values (positive/negative)
     */
    getChangeColorClass(changeValue: number): string {
        if (changeValue > 0) return 'text-green-600';
        if (changeValue < 0) return 'text-red-600';
        return 'text-gray-600';
    }

    /**
     * Get icon for change values (up/down/stable)
     */
    getChangeIcon(changeValue: number): string {
        if (changeValue > 0) return 'arrow_upward';
        if (changeValue < 0) return 'arrow_downward';
        return 'remove';
    }

    /**
     * Track by function for ngFor loops
     *
     * @param index
     * @param item
     */
    trackByFn(index: number, item: any): any {
        return item.id || index;
    }


}
