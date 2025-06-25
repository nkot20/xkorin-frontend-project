import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, OnDestroy,  ChangeDetectionStrategy, ChangeDetectorRef, ViewEncapsulation, HostListener, } from '@angular/core';
import { CommonModule, AsyncPipe, CurrencyPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatRippleModule } from '@angular/material/core';  
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';
import { forkJoin, Observable, Subject, takeUntil, tap } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { User } from '../../../../core/user/user.types';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { finalize } from 'rxjs/operators';
//Services
import { ProgramService } from 'app/core/program/program.service';
import { UserService } from '../../../../core/user/user.service';
import { ImprintService } from '../../../../core/imprint/imprint.service';
import { ExamService } from '../../../../core/exam/exam.service';
import { ProjectService } from 'app/modules/admin/dashboards/project/project.service';
import { Program } from 'app/core/program/program.types';
import { ProjetsService } from 'app/core/projects/project.service';
import { TranslocoService } from '@ngneat/transloco';



// Register Chart.js components
Chart.register(...registerables);

@Component({
  selector: 'project',
  templateUrl: './project.component.html',
  styleUrls: ['./project.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,

    TranslocoModule,
    MatIconModule,
    MatButtonModule,
    MatRippleModule,
    MatMenuModule,
    MatTabsModule,
    MatButtonToggleModule,
    NgApexchartsModule,
    NgFor,
    NgIf,
    MatTableModule,
    NgClass,
    CurrencyPipe,
    AsyncPipe,
    MatCardModule,
    MatCheckboxModule,
    FormsModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,

  ]
})
export class ProjectComponent implements OnInit, AfterViewInit, OnDestroy {
  //For the cursor
  userAvatarUrl = 'assets/images/avatars/img.png';
  avatarX: number = 0;
  avatarY: number = 0;
  @ViewChild('chartContainer') chartContainer!: ElementRef;
  @ViewChild('chartCanvas') chartCanvas!: ElementRef;

  data: any;
    infosDetails: any;
    private _unsubscribeAll: Subject<any> = new Subject<any>();
    user$: Observable<any>;
    user: User;
    exams: any[];
    affiliatedPrograms: any[] = [];
    programsByStatus: {[key: string]: any[]} = {};
    filteredProgramsByStatus: {[key: string]: any[]} = {};
    selectedStatus: string = 'All';
    programStatusColors = {
      'Open': 'green',
      'Not open': 'red',
      'Identification of the beneficiaries': 'yellow'
    };
    isLoading: boolean = true;
    isLoadingInfosDetails = true;
    totalAmount: number = 0;
    imprintsNames: string[] = [];
    lastIndex: number = 0;
    averageIndex: number = 0;
    programs$: Observable<Program[]>;
    usagerId: string = localStorage.getItem('usagerId');

    // Projets variables
    userProjects: any[] = [];
    isLoadingProjects: boolean = false;
    selectedProject: any = null;
    projectMenuOpen: boolean = false;

    // View state
    viewMode: 'programs' | 'projects' = 'programs';
  
  // Reference to get the canvas
  //@ViewChild('chartCanvas') chartCanvas: ElementRef;
  
  // Dashboard data
  assessmentData = {
    you: {
        total: 0,
        audited: 0,
        noAudited: 0,
        inProgress: 0,
    },
    community: {
        total: 0,
        audited: 0,
        noAudited: 0,
        inProgress: 0,
    }
  };

  inclusiveIndexData = {
    you: {
        value: 0,
        change: 0,
        isPositive: true
    },
    community: {
        value: 0,
        change: 0,
        isPositive: true
    }
  };
  selectedProgramId: string | null = null;

  totalPrograms: number = 0;
  currentPage: number = 1;
  pageSize: number = 3;
  itemsPerPage: number = 3;
  totalItems: number = 0;
  loading: boolean = true;
  totalPages: number = 0;
  isMenuOpen = false;
  isStatusMenuOpen = false;

    private lifecycleChart: Chart;
    private chart: Chart;

    userCciData: any[] = [];
    globalAvgCciData: any[] = [];
    maxCciData: { month: string; maxCci: number }[] = [];
    minCciData: { month: string; minCci: number }[] = [];

  

    dashboardStats: {
      user: {
        totalProjects: number;
        statusDistribution: { 
          status: string; 
          count: number; 
          percentage: number 
        }[];
      },
      global: {
        totalProjects: number;
        statusDistribution: { 
          status: string; 
          count: number; 
          percentage: number 
        }[];
      }
    } = {
      user: {
        totalProjects: 0,
        statusDistribution: []
      },
      global: {
        totalProjects: 0,
        statusDistribution: []
      }
    };

  

    inclusiveIndexDetails: {
      project: {
        initialIndex: number;
        auditedIndex: number;
        lastIndex: number;
        graduated: number;
      },
      global: {
        initialIndex: number;
        auditedIndex: number;
        lastIndex: number;
        graduated: number;
      }
    } = {
      project: {
        initialIndex: 0,
        auditedIndex: 0,
        lastIndex: 0,
        graduated: 0
      },
      global: {
        initialIndex: 0,
        auditedIndex: 0,
        lastIndex: 0,
        graduated: 0
      }
    };

    // Existing variables for the ICI component
    programMenuOpen: boolean = false;
    selectedProgram: any = null;
    iciProjectMenuOpen: boolean = false;
    iciSelectedProject: any = null;
    iciError: string | null = null;

    // New variables for the chart
    chartProgramMenuOpen: boolean = false;
    chartSelectedProgram: any = null;
    chartError: string | null = null;
    
    // View state already defined above, no need to redefine
    // viewMode: 'programs' | 'projects' = 'programs';

  

    chartData: {
      maxValues: number[];
      minValues: number[];
      userValues: number[];
      avgValues: number[];
      months: string[];
    } = {
      maxValues: [],
      minValues: [],
      userValues: [],
      avgValues: [],
      months: []
    };

  

    /**
     * Constructor
     */
    constructor(
      private _projectService: ProjectService,
      private _router: Router,
      private _userService: UserService,
      private _examService: ExamService,
      private _programService: ProgramService,
      private _imprintService: ImprintService,
      private _projetsService: ProjetsService,
      private cdr: ChangeDetectorRef,
      private _translocoService: TranslocoService
  ) {}


  
  ngOnInit(): void {
    this.user$ = this._userService.user$;
    this.user = this._userService.userValue;
    
    this.loadAffiliatedPrograms();
    this.loadUserProjects();
    this.loadDashboardData();
    this.loadDashboardStats();
  }

  /**
   * Loads user projects
   */
  loadUserProjects(): void {
    this.isLoadingProjects = true;
    
    this._projetsService.getUserProjectsList(this.usagerId).subscribe({
      next: (projects) => {
        this.userProjects = projects;
        
        // Automatically select first project if available
        if (this.userProjects && this.userProjects.length > 0) {
          this.selectProject(this.userProjects[0]);
        }
        
        this.isLoadingProjects = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isLoadingProjects = false;
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Selects a project and updates the chart
   */
  selectProject(project: any): void {
    this.selectedProject = project;
    this.projectMenuOpen = false;
    this.viewMode = 'projects';
    
    // Update chart with project data
    this.fetchChartData();
    
    this.cdr.detectChanges();
  }

  /**
   * Toggles display between programs and projects
   */
  toggleViewMode(mode: 'programs' | 'projects'): void {
    if (this.viewMode !== mode) {
      this.viewMode = mode;
      
      // Close all dropdown menus
      this.chartProgramMenuOpen = false;
      this.projectMenuOpen = false;
      
      // Refresh chart with new data
      this.fetchChartData();
      
      this.cdr.detectChanges();
    }
  }

  /**
   * Opens/closes the projects menu
   */
  toggleProjectMenu(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    this.projectMenuOpen = !this.projectMenuOpen;
    
    // Close other menus
    if (this.projectMenuOpen) {
      this.isStatusMenuOpen = false;
      this.programMenuOpen = false;
      this.chartProgramMenuOpen = false;
    }
    
    this.cdr.detectChanges();
  }


  ngAfterViewInit(): void {
    this.fetchChartData();
    // Chart initialization will be done after data is fetched in the fetchChartData callback
  }

  fetchChartData(): void {
    this.isLoading = true;
    this.chartError = null; // Reset error messages

    // Use selected program or project ID based on view mode
    const projectId = this.selectedProject?._id || null;
    const programId = this.chartSelectedProgram?.id || null;

    // Check if we have necessary IDs
    if (!projectId && !programId) {
      // No project or program selected, display global data
      this.loadGlobalChartData();
      return;
    }

    // Use getBlock4Dashboard to get specific project and program data
    this._examService.getBlock4Dashboard(programId, projectId, this.usagerId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          // If a chart already exists, destroy it before creating a new one
          if (this.chart) {
            this.chart.destroy();
          }

          if (response && response.monthly) {
            // Prepare data for chart from the new format
            this.prepareNewChartData(response.monthly);
            this.initChart();
          } else {
            this.chartError = "No data available for this selection";
          }
        },
        error: (error) => {
          // Check if error indicates project and program are not linked
          if (error.status === 404 || error.status === 400) {
            this.chartError = "This project and program are not linked. Please select a valid combination.";
          } else {
            this.chartError = "An error occurred while loading data";
          }
          
          // Don't initialize chart on error since it won't be displayed
          this.prepareEmptyChartData();
        }
      });
  }

  /**
   * Loads global chart data when no project or program is selected
   */
  loadGlobalChartData(): void {
    // Data sources for different series of the global chart
    forkJoin({
      maxData: this._examService.getGlobalMonthlyMaxCci(),
      minData: this._examService.getGlobalMonthlyMinCci(),
      userCciData: this._examService.getGlobalMonthlyUsagerCci(this.usagerId),
      globalAvgData: this._examService.getGlobalMonthlyAvgCci()
    }).pipe(
      finalize(() => {
        this.isLoading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: ({ maxData, minData, userCciData, globalAvgData }) => {
        // If a chart already exists, destroy it before creating a new one
        if (this.chart) {
          this.chart.destroy();
        }
        
        // Initialize chart with global data
        this.initLifecycleChart(
          maxData, 
          minData, 
          userCciData, 
          globalAvgData
        );
        this.prepareChartData(
          maxData, 
          minData, 
          userCciData, 
          globalAvgData
        );
        this.initChart();
      },
      error: (error) => {
        this.chartError = "An error occurred while loading global data";
        this.prepareEmptyChartData();
      }
    });
  }

  /**
   * Prepares chart data from the new API format
   */
  prepareNewChartData(monthlyData: any[]): void {
    this.chartData.months = monthlyData.map(item => item.month);
    
    this.chartData.maxValues = monthlyData.map(item => item.max);
    this.chartData.minValues = monthlyData.map(item => item.min);
    this.chartData.avgValues = monthlyData.map(item => item.avg);
    this.chartData.userValues = monthlyData.map(item => item.user);
  }

  /**
   * Prepares empty chart data in case of error
   */
  prepareEmptyChartData(): void {
    this.chartData.months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    this.chartData.maxValues = Array(12).fill(0);
    this.chartData.minValues = Array(12).fill(0);
    this.chartData.avgValues = Array(12).fill(0);
    this.chartData.userValues = Array(12).fill(0);
  }

  initLifecycleChart(maxData: any[], minData: any[], userCciData: any[], globalAvgData: any[]): void {
    this.isLoading = true;

    const ctx = document.getElementById('lifecycleChart') as HTMLCanvasElement;

    this.isLoading = false;
    this.cdr.detectChanges();

    // Fusion of the months
    const months = Array.from(new Set([
        ...maxData.map(d => d.month),
        ...minData.map(d => d.month),
        ...userCciData.map(d => d.month),
        ...globalAvgData.map(d => d.month)
    ])).sort();

    // Extract the values of the months
    const maxCciValues = months.map(month => maxData.find(d => d.month === month)?.maxCci || 0);
    const minCciValues = months.map(month => minData.find(d => d.month === month)?.minCci || 0);
    const userCciValues = months.map(month => userCciData.find(d => d.month === month)?.totalCci || 0);
    const globalAvgValues = months.map(month => globalAvgData.find(d => d.month === month)?.avgCci || 0);


    this.lifecycleChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Max CCI',
                    data: maxCciValues,
                    borderColor: 'rgb(46, 204, 64)',
                    backgroundColor: 'rgba(46, 204, 64)',
                    borderWidth: 2,
                    tension: 0.4
                },
                {
                    label: 'Min CCI',
                    data: minCciValues,
                    borderColor: 'rgb(255, 83, 73)',
                    backgroundColor: 'rgba(255, 83, 73)',
                    borderWidth: 2,
                    tension: 0.4
                },
                {
                    label: 'CCI Utilisateur',
                    data: userCciValues,
                    borderColor: 'rgb(139, 0, 139)',
                    backgroundColor: 'rgba(139, 0, 139)',
                    borderWidth: 2,
                    tension: 0.4
                },
                {
                    label: 'CCI Global Moyenne',
                    data: globalAvgValues,
                    borderColor: 'rgb(10, 10, 26)',
                    backgroundColor: 'rgba(10, 10, 26)',
                    borderWidth: 2,
                    tension: 0.4
                }
            ]
        },
        options: {
            interaction: {
                mode: 'nearest',
                intersect: false
            },
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: true
                }
            }
        } as ChartConfiguration['options']
        
    });
  }

  toggleMenu(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
      this.isMenuOpen = !this.isMenuOpen;
    
    // Close other menus
    if (this.isMenuOpen) {
      this.isStatusMenuOpen = false;
      this.programMenuOpen = false;
      this.projectMenuOpen = false;
    }
    
      this.cdr.detectChanges();
  }

  // Handle document clicks to close dropdown menus
  @HostListener('document:click', ['$event'])
  handleDocumentClick(event: MouseEvent): void {
    // Check if the click is outside the status menu
    const statusMenuButton = document.querySelector('.status-menu-button');
    const statusMenuDropdown = document.querySelector('.status-menu-dropdown');
    let clickedInStatusMenu = false;
    
    if (statusMenuButton && statusMenuDropdown) {
        clickedInStatusMenu = statusMenuButton.contains(event.target as Node) || 
                            statusMenuDropdown.contains(event.target as Node);
    }
    
    // Check if the click is outside the program menu
    const programMenuButton = document.querySelector('.program-menu-button');
    const programMenuDropdown = document.querySelector('.program-menu-dropdown');
    let clickedInProgramMenu = false;
    
    if (programMenuButton && programMenuDropdown) {
        clickedInProgramMenu = programMenuButton.contains(event.target as Node) || 
                            programMenuDropdown.contains(event.target as Node);
    }
    
    // Check if the click is outside the project menu
    const projectMenuButton = document.querySelector('.project-menu-button');
    const projectMenuDropdown = document.querySelector('.project-menu-dropdown');
    let clickedInProjectMenu = false;
    
    if (projectMenuButton && projectMenuDropdown) {
        clickedInProjectMenu = projectMenuButton.contains(event.target as Node) || 
                            projectMenuDropdown.contains(event.target as Node);
    }
    
    // Check if the click is outside the program menu for the chart
    const chartProgramMenuButton = document.querySelector('.chart-program-menu-button');
    const chartProgramMenuDropdown = document.querySelector('.chart-program-menu-dropdown');
    let clickedInChartProgramMenu = false;
    
    if (chartProgramMenuButton && chartProgramMenuDropdown) {
        clickedInChartProgramMenu = chartProgramMenuButton.contains(event.target as Node) || 
                                chartProgramMenuDropdown.contains(event.target as Node);
    }
    
    // Check if the click is outside the project menu for ICI
    const iciProjectMenuButton = document.querySelector('.ici-project-menu-button');
    const iciProjectMenuDropdown = document.querySelector('.ici-project-menu-dropdown');
    let clickedInIciProjectMenu = false;
    
    if (iciProjectMenuButton && iciProjectMenuDropdown) {
        clickedInIciProjectMenu = iciProjectMenuButton.contains(event.target as Node) || 
                               iciProjectMenuDropdown.contains(event.target as Node);
    }
    
    // Close menus if the click is outside
    if (this.isStatusMenuOpen && !clickedInStatusMenu) {
        this.isStatusMenuOpen = false;
        this.cdr.detectChanges();
    }
    
    if (this.programMenuOpen && !clickedInProgramMenu) {
        this.programMenuOpen = false;
        this.cdr.detectChanges();
    }
    
    if (this.projectMenuOpen && !clickedInProjectMenu) {
        this.projectMenuOpen = false;
        this.cdr.detectChanges();
    }
    
    if (this.chartProgramMenuOpen && !clickedInChartProgramMenu) {
        this.chartProgramMenuOpen = false;
        this.cdr.detectChanges();
    }
    
    if (this.iciProjectMenuOpen && !clickedInIciProjectMenu) {
        this.iciProjectMenuOpen = false;
        this.cdr.detectChanges();
    }
  }

  /**
   * Safely toggle status menu dropdown with proper event handling
   */
  toggleStatusMenu(event: Event): void {
    // Stop the event from propagating to document click handler
    event.preventDefault();
    event.stopPropagation();
    
    // Toggle the menu state
    this.isStatusMenuOpen = !this.isStatusMenuOpen;
    
    // Ensure other dropdowns are closed
    if (this.isStatusMenuOpen) {
      this.programMenuOpen = false;
      this.projectMenuOpen = false;
    }
    
    this.cdr.detectChanges();
  }

  loadAffiliatedPrograms(): void {
    this.isLoading = true;

    this._programService.getAffiliatedProgramsByUsagerId(this.usagerId).pipe(
        finalize(() => {
            this.isLoading = false;
            this.cdr.detectChanges();
        })
    ).subscribe({
        next: (response) => {
            // Store original data grouped by status
            this.programsByStatus = response || {};
            this.filteredProgramsByStatus = {...this.programsByStatus};
            
            // Flatten programs for other features
            this.affiliatedPrograms = Object.values(response || {}).flat().map((program: any) => ({
                id: program._id,
                name: program.name || 'Unknown Program',
                icon: program.logoProgram || 'business',
                status: program.status,
                logo: program.logoProgram,
                institutionId: program.institutionId,
                targetInstitutionId: program.targetInstitutionId,
                amount: program.amount,
                numberOfParticipants: program.numberOfParticipants,
                archived: program.archived,
                createdAt: program.createdAt,
                updatedAt: program.updatedAt,
                description: program.description,
                aim: program.aim,
                acronym: program.acronym,
                startDate: program.startDate,
                endDate: program.endDate,
                code: program.code
            }));
            
            this.totalPrograms = this.affiliatedPrograms.length;
            this.totalPages = Math.ceil(this.totalPrograms / this.itemsPerPage);
            
            // Initialize the two program selectors with the first program if available
            if (this.affiliatedPrograms.length > 0) {
                // For the ICI component
                this.selectProgramForICI(this.affiliatedPrograms[0]);
                
                // For the chart
                this.chartSelectedProgram = this.affiliatedPrograms[0];
                // Refresh the chart now that we have a selected program
                this.fetchChartData();
            }
            
            this.cdr.detectChanges();
        },
        error: (error) => {
            // console call removed
        }
    });
  }

  paginatedPrograms(): any[] {
      const startIndex = (this.currentPage - 1) * this.itemsPerPage;
      return this.affiliatedPrograms.slice(startIndex, startIndex + this.itemsPerPage);
  }

  getPageNumbers(): number[] {
      return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  changePage(direction: number): void {
      const newPage = this.currentPage + direction;
      if (newPage >= 1 && newPage <= this.totalPages) {
          this.currentPage = newPage;
      }
  }

  goToPage(page: number): void {
      if (page >= 1 && page <= this.totalPages) {
          this.currentPage = page;
      }
  }

  selectProgram(programId: string): void {
    this.selectedProgramId = programId;
    this.loadInclusiveIndexData();
  }

  loadDashboardData(): void {
        
    this.isLoading = true;

    forkJoin({
        totalUsager: this._examService.getTotalExamForUsager(this.usagerId),
        totalPopulation: this._examService.getTotalCountExamForPopulation(),
        auditPercentage: this._examService.getAuditPercentage(),
        usagerAudit: this._examService.getUsagerAuditPercentage(this.usagerId)
    }).pipe(
        finalize(() => {
            this.isLoading = false;
            this.cdr.detectChanges();
        })
    ).subscribe({
        next: ({ totalUsager, totalPopulation, auditPercentage, usagerAudit }) => {
            this.assessmentData.you.total = totalUsager.count ?? 0;
            this.assessmentData.community.total = totalPopulation.totalEvaluations ?? 0;
            
            this.assessmentData.community.audited = auditPercentage.auditedPercentage;
            this.assessmentData.community.noAudited = auditPercentage.nonAuditedPercentage;
            this.assessmentData.community.inProgress = 100 - (auditPercentage.auditedPercentage + auditPercentage.nonAuditedPercentage);
            
            this.assessmentData.you.audited = usagerAudit.auditedPercentage;
            this.assessmentData.you.noAudited = usagerAudit.nonAuditedPercentage;
            this.assessmentData.you.inProgress = 100 - (usagerAudit.auditedPercentage + usagerAudit.nonAuditedPercentage);
        },
        error: (error) => {
            // console call removed
        }
    });
  }

  loadDashboardStats(): void {
    this.isLoading = true;

    this._examService.getBlock1Dashboard(this.usagerId).pipe(
        finalize(() => {
            this.isLoading = false;
            this.cdr.detectChanges();
        })
    ).subscribe({
      next: (response) => {
        this.dashboardStats = response;
        this.cdr.detectChanges();
        },
        error: (error) => {
        // console call removed
        }
    });
  }

  prepareChartData(maxData: any[], minData: any[], userCciData: any[], globalAvgData: any[]): void {
    // Merge months to get a complete list
    this.chartData.months = Array.from(new Set([
        ...maxData.map(d => d.month),
        ...minData.map(d => d.month),
        ...userCciData.map(d => d.month),
        ...globalAvgData.map(d => d.month)
    ])).sort();

    // Extract values for each month
    this.chartData.maxValues = this.chartData.months.map(month => 
        maxData.find(d => d.month === month)?.maxCci || 0);
    
    this.chartData.minValues = this.chartData.months.map(month => 
        minData.find(d => d.month === month)?.minCci || 0);
    
    this.chartData.userValues = this.chartData.months.map(month => 
        userCciData.find(d => d.month === month)?.totalCci || 0);
    
    this.chartData.avgValues = this.chartData.months.map(month => 
        globalAvgData.find(d => d.month === month)?.avgCci || 0);
  }

  /**
   * Initialize the chart with dynamic data
   */
  initChart(): void { 
    // If error message is displayed, canvas is not rendered, so do nothing
    if (this.chartError) {
      return;
    }
    
    // Use dynamic data instead of static values
    const ctx = document.getElementById('chartCanvas') as HTMLCanvasElement;
    if (!ctx) {
      return;
    }
    
    // Get translations for chart labels
    const transloco = this._translocoService;
    const meLabel = transloco.translate('ProjectComponent.me');
    const maxLabel = transloco.translate('ProjectComponent.max');
    const minLabel = transloco.translate('ProjectComponent.min');
    const communityLabel = transloco.translate('ProjectComponent.community');
    
    // Exact colors as in the image
    const purpleColor = '#d946ef';  // For "Me"
    const greenColor = '#10b981';   // For "Max"
    const blueColor = '#4f46e5';    // For "Community"
    const redColor = '#ef4444';     // For "Min"
    
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.chartData.months.length > 0 ? this.chartData.months : ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
        datasets: [
          {
            label: meLabel,
            data: this.chartData.userValues.length > 0 ? this.chartData.userValues : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            borderColor: purpleColor,
            backgroundColor: 'rgba(217, 70, 239, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: purpleColor,
            pointBackgroundColor: '#fff',
            fill: false,
            cubicInterpolationMode: 'monotone'
          },
          {
            label: maxLabel,
            data: this.chartData.maxValues.length > 0 ? this.chartData.maxValues : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            borderColor: greenColor,
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: greenColor,
            pointBackgroundColor: '#fff',
            fill: false,
            cubicInterpolationMode: 'monotone'
          },
          {
            label: minLabel,
            data: this.chartData.minValues.length > 0 ? this.chartData.minValues : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            borderColor: redColor,
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: redColor,
            pointBackgroundColor: '#fff',
            fill: false,
            cubicInterpolationMode: 'monotone',
            order: 4
          },
          {
            label: communityLabel,
            data: this.chartData.avgValues.length > 0 ? this.chartData.avgValues : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            borderColor: blueColor,
            backgroundColor: 'rgba(79, 70, 229, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: blueColor,
            pointBackgroundColor: '#fff',
            fill: false,
            cubicInterpolationMode: 'monotone'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'nearest',
          intersect: false
        },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 10,
              color: '#9ca3af'
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#9ca3af'
            }
          }
        },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              usePointStyle: true,
              padding: 15,
              color: '#4b5563',
              font: {
                family: "'Inter', sans-serif",
                size: 12
              }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            titleColor: '#111827',
            bodyColor: '#4b5563',
            borderColor: 'rgba(0, 0, 0, 0.1)',
            borderWidth: 1,
            cornerRadius: 8,
            padding: 10,
            displayColors: true,
            usePointStyle: true
          }
        },
        animation: {
          duration: 1000
        }
      } as ChartConfiguration['options']
    });
  }

  /**
   * Gets the percentage for a specific status from the status distribution
   * @param statusDistribution The status distribution
   * @param status The status to look for (audited, completed, in_progress, todo)
   * @returns The percentage of the status, 0 if not found
   */
  getStatusPercentage(statusDistribution: any[], status: string): number {
    if (!statusDistribution || !Array.isArray(statusDistribution) || statusDistribution.length === 0) {
      return 0;
    }
    
    const statusItem = statusDistribution.find(item => item.status === status);
    return statusItem ? statusItem.percentage : 0;
  }

  ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
        
        if (this.lifecycleChart) {
            this.lifecycleChart.destroy();
        }
  }

  /**
   * Toggles the program selection menu dropdown for ICI card
   */
  toggleProgramMenu(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    this.programMenuOpen = !this.programMenuOpen;
    
    // Ensure other dropdowns are closed
    if (this.programMenuOpen) {
      this.isStatusMenuOpen = false;
      this.projectMenuOpen = false;
      this.chartProgramMenuOpen = false;
    }
    
    this.cdr.detectChanges();
  }
  
  /**
   * Toggles the program selection menu dropdown for chart
   */
  toggleChartProgramMenu(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    this.chartProgramMenuOpen = !this.chartProgramMenuOpen;
    
    // Ensure other dropdowns are closed
    if (this.chartProgramMenuOpen) {
      this.isStatusMenuOpen = false;
      this.programMenuOpen = false;
      this.projectMenuOpen = false;
    }
    
    this.cdr.detectChanges();
  }

  /**
   * Select a program for ICI section
   */
  selectProgramForICI(program: any): void {
    // Ensure program has at least an ID
    if (!program || !program.id) {
      return;
    }
    
    this.selectedProgram = program;
    this.programMenuOpen = false;
    
    // Update UI to indicate selected program
    this.loadInclusiveConfidenceIndexData();
    
    this.cdr.detectChanges();
  }
  
  /**
   * Select a program for the chart and update display
   */
  selectProgramForChart(program: any): void {
    if (this.chartSelectedProgram?.id !== program.id) {
        this.chartSelectedProgram = program;
        this.viewMode = 'programs';
        
        // Update chart with program data
        this.fetchChartData();
    }
    
    this.chartProgramMenuOpen = false;
    this.cdr.detectChanges();
  }

  loadInclusiveConfidenceIndexData(): void {
    // Check if we have a selected program and project
    if (!this.selectedProgram?.id) {
      return;
    }

    // Reset error
    this.iciError = null;
    this.isLoading = true;

    // Use both programId and projectId if available
    const programId = this.selectedProgram.id;
    const projectId = this.iciSelectedProject?._id || null;

    // Use getBlock2Dashboard with the three parameters
    this._examService.getBlock2Dashboard(programId, projectId, this.usagerId).pipe(
      finalize(() => {
        this.isLoading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (response) => {
        if (response) {
          this.inclusiveIndexDetails = response;
        } else {
          this.iciError = "No data available for this selection";
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        // Display error message if project and program are not linked
        if (error.status === 404 || error.status === 400) {
          this.iciError = "This project and program are not linked. Please select a valid combination.";
        } else {
          this.iciError = "An error occurred while loading data";
        }
        this.cdr.detectChanges();
      }
    });
  }

  // Method that will no longer be used because it is replaced by loadInclusiveConfidenceIndexData
  loadInclusiveIndexData(): void {
    if (!this.selectedProgramId) {
        return;
    }

    this.isLoading = true;

    forkJoin({
        usagerIndice: this._examService.getValueIndiceUsagerByProgram(this.usagerId, this.selectedProgramId),
        populationIndice: this._examService.getValueIndicePopulationByProgram(this.selectedProgramId)
    }).pipe(
        finalize(() => {
            this.isLoading = false;
            this.cdr.detectChanges();
        })
    ).subscribe({
        next: ({ usagerIndice, populationIndice }) => {
            this.inclusiveIndexData.you.value = usagerIndice.totalCci ?? 0;
            this.inclusiveIndexData.you.change = usagerIndice.averageCci ?? 0;
            this.inclusiveIndexData.you.isPositive = usagerIndice.averageCci >= 0;

            this.inclusiveIndexData.community.value = populationIndice.indice ?? 0;
            this.inclusiveIndexData.community.change = 0; 
            this.inclusiveIndexData.community.isPositive = populationIndice.indice >= 0;
        },
        error: (error) => {
            
        }
    });
  }

  /**
   * Handle status filter selection
   */
  filterByStatus(status: string, event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    this.selectedStatus = status;
    
    if (status === 'All') {
      this.filteredProgramsByStatus = {...this.programsByStatus};
    } else {
      this.filteredProgramsByStatus = {};
      if (this.programsByStatus[status]) {
        this.filteredProgramsByStatus[status] = this.programsByStatus[status];
      }
    }
    
    this.isStatusMenuOpen = false;
    this.cdr.detectChanges();
  }

  /**
   * Navigate to programs view
   */
  viewAllPrograms(): void {
    this._router.navigate(['/program/list']);
  }

  /**
   * Check if a program has a valid logo URL
   */
  hasValidLogo(logoUrl: string): boolean {
    return logoUrl && logoUrl.trim() !== '' && 
           (logoUrl.startsWith('http') || logoUrl.startsWith('https') || logoUrl.startsWith('/assets'));
  }

  /**
   * Opens/closes the project menu for the ICI section
   */
  toggleIciProjectMenu(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    this.iciProjectMenuOpen = !this.iciProjectMenuOpen;
    
    // Close other menus if this one is open
    if (this.iciProjectMenuOpen) {
      this.isStatusMenuOpen = false;
      this.programMenuOpen = false;
      this.projectMenuOpen = false;
      this.chartProgramMenuOpen = false;
    }
    
    this.cdr.detectChanges();
  }

  /**
   * Selects a project for the ICI section
   */
  selectProjectForICI(project: any): void {
    this.iciSelectedProject = project;
    this.iciProjectMenuOpen = false;
    
    this.loadInclusiveConfidenceIndexData();
    
    this.cdr.detectChanges();
  }

}