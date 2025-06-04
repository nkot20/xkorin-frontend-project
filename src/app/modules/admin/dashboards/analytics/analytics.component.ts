import { AsyncPipe, DecimalPipe, NgFor, NgIf } from '@angular/common';
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    OnDestroy,
    OnInit,
    ViewEncapsulation,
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
import {ImprintService} from "../../../../core/imprint/imprint.service";
import {MatCardModule} from "@angular/material/card";
import {TranslocoModule} from "@ngneat/transloco";
import {MatSelectModule} from "@angular/material/select";
import { ProgramService } from 'app/core/program/program.service';

@Component({
    selector       : 'analytics',
    templateUrl    : './analytics.component.html',
    styleUrls      : ['./analytics.component.scss'],
    encapsulation  : ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone     : true,
    imports: [MatButtonModule, MatIconModule, MatMenuModule, MatButtonToggleModule, NgApexchartsModule, MatTooltipModule, NgFor, DecimalPipe, AsyncPipe, MatCardModule, NgIf, TranslocoModule, MatSelectModule],
})
export class AnalyticsComponent implements OnInit, OnDestroy {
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

    // Stats dashboard
    totalCandidates: number = 450;
    selectedCandidates: number = 175;
    totalPrograms: number = 24;
    activePrograms: number = 4;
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
    resourcesRatio: number = 0.40;
    resourcesRatioPercentage: string = '40.0%';
    allocatedResources: number = 75000;
    estimatedNeeds: number = 95000;
    auditedResources: number = 95000;
    resourceCoverage: number = 79.0; 
    chartYAxisTicks: number[] = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    
    // Program Journey data
    journeyPhases = [
        { 
            name: 'Phase 4', 
            admitted: 110, 
            notAdmitted: 35, 
            leave: 90 
        },
        { 
            name: 'Phase 3', 
            admitted: 145, 
            notAdmitted: 45, 
            leave: 65 
        },
        { 
            name: 'Phase 2', 
            admitted: 190, 
            notAdmitted: 95, 
            leave: 50 
        },
        { 
            name: 'Phase 1', 
            admitted: 285, 
            notAdmitted: 165, 
            leave: 0 
        }
    ];
    
    // Progression tunnel
    progressionTunnel = {
        registered: 1840830,
        selected: 102323,
        inProgress: 10829,
        completed: 506,
        rejected: 420000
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
        this._participantService.getGlobalParticipantSelectionRate()
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.globalParticipantSelectionRate = data;
                },
                error: (error) => {
                   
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
                    this.isLoadingParticipantsByPhase = false;
                },
                error: (error) => {
                    this.isLoadingParticipantsByPhase = false;
                }
            });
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

    initStaticData(): void {
    }
    
    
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
                height: 300,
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
                borderColor: '#f1f5f9',
                strokeDashArray: 1,
                padding: {
                    top: 0,
                    right: 0,
                    bottom: 0,
                    left: 0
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
                categories: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
                axisBorder: {
                    show: false
                },
                axisTicks: {
                    show: false
                },
                labels: {
                    style: {
                        fontSize: '11px',
                        fontWeight: 400,
                        colors: '#64748b'
                    }
                }
            },
            yaxis: {
                show: false, // Hide default y-axis since we're using our own
                min: 0,
                max: 100,
                tickAmount: 10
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
     * Track by function for ngFor loops
     *
     * @param index
     * @param item
     */
    trackByFn(index: number, item: any): any {
        return item.id || index;
    }
}
