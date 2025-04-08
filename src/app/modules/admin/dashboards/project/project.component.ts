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
import { finalize } from 'rxjs/operators';
//Services
import { ProgramService } from 'app/core/program/program.service';
import { UserService } from '../../../../core/user/user.service';
import { ImprintService } from '../../../../core/imprint/imprint.service';
import { ExamService } from '../../../../core/exam/exam.service';
import { ProjectService } from 'app/modules/admin/dashboards/project/project.service';
import { Program } from 'app/core/program/program.types';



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
    isLoading: boolean = true;
    isLoadingInfosDetails = true;
    totalAmount: number = 0;
    imprintsNames: string[] = [];
    lastIndex: number = 0;
    averageIndex: number = 0;
    programs$: Observable<Program[]>;
    usagerId: string = localStorage.getItem('usagerId');


  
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

    private lifecycleChart: Chart;
    private chart: Chart;

    userCciData: any[] = [];
    globalAvgCciData: any[] = [];
    maxCciData: { month: string; maxCci: number }[] = [];
    minCciData: { month: string; minCci: number }[] = [];

  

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
      private cdr: ChangeDetectorRef
  ) {}


  
  ngOnInit(): void {
    this.user$ = this._userService.user$;
    this.user = this._userService.userValue;
    
    this.loadAffiliatedPrograms();
    this.loadDashboardData();
    this.loadInclusiveIndexData();
  }


  ngAfterViewInit(): void {
    this.fetchChartData();
    // Chart initialization
    setTimeout(() => {
      this.initChart();
    }, 50);
  }

  fetchChartData(): void {
    this.isLoading = true;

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
            this.initLifecycleChart(maxData, minData, userCciData, globalAvgData);
            console.error("isLoading :", this.isLoading);
        },
        error: (error) => {
            console.error("Erreur lors du chargement des données du graphique :", error);
        }
    });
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

  toggleMenu() {
      this.isMenuOpen = !this.isMenuOpen;
      this.cdr.detectChanges();
  }

  // To close the menu after a click outside of this zone
  @HostListener('document:click', ['$event'])
  onClick(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (!target.closest('.menu-button')) {
      this.isMenuOpen = false;
      }
  }

  loadAffiliatedPrograms(): void {
    //this.isLoading = true;

    this._programService.getAffiliatedProgramsByUsagerId(this.usagerId).pipe(
        finalize(() => {
            this.isLoading = false;
            this.cdr.detectChanges();
        })
    ).subscribe({
        next: (response) => {
            console.log("Réponse API:", response);
            this.affiliatedPrograms = Object.values(response || {}).flat().map((program: any) => ({
                id: program._id,
                name: program.name || 'Unknown Program',
                icon: program.logoProgram || 'help',
                status: program.status
            }));
            this.totalPrograms = this.affiliatedPrograms.length;
            this.totalPages = Math.ceil(this.totalPrograms / this.itemsPerPage);
        },
        error: (error) => {
            console.error('Erreur lors du chargement des programmes affiliés :', error);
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
    console.log('selectedProgram :', this.selectedProgramId);
    console.log('programId :', programId);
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
            console.error("Erreur lors du chargement des données du dashboard :", error);
        }
    });
  }

  loadInclusiveIndexData(): void {
    if (!this.selectedProgramId) {
        console.warn("Aucun programme sélectionné, impossible de charger les indices inclusifs.");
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
            console.error("Erreur lors du chargement des indices inclusifs :", error);
        }
    });
  }


  // Method to initialize the chart with static data
  initChart(): void { 
    // Static data for the chart - months of the year
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    
    // Data for different lines based on the image
    const purpleValues = [10, 10, 10, 15, 25, 15, 40, 45, 40, 40, 90, 95]; // Purple line (starts low, ends high)
    const greenValues = [10, 20, 25, 30, 30, 40, 35, 85, 80, 75, 70, 72];  // Green line (rises in the middle)
    const blueValues = [10, 30, 60, 30, 60, 30, 75, 30, 75, 50, 55, 75];   // Blue line (zigzag)
    const redValues = [5, 5, 12, 8, 15, 10, 20, 25, 20, 25, 35, 30];       // Red line (Min, lower values)
    
    // Exact colors as in the image
    const purpleColor = '#d946ef';  // Lighter purple color
    const greenColor = '#10b981';   // Green similar to the one in the image
    const blueColor = '#4f46e5';    // Darker blue
    const redColor = '#ef4444';     // Red for the Min line
    
    // Create the chart
    const ctx = document.getElementById('chartCanvas') as HTMLCanvasElement;
    if (!ctx) {
      
      return;
    }
    
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Moi',
            data: purpleValues,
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
            label: 'Max',
            data: greenValues,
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
            label: 'Min',
            data: redValues,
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
            label: 'Communauté',
            data: blueValues,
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

  ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
        
        if (this.lifecycleChart) {
            this.lifecycleChart.destroy();
        }
  }

}