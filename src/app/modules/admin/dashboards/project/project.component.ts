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
    affiliatedPrograms: Record<string, any[]> = {};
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
        todo: 0
    },
    community: {
        total: 0,
        audited: 0,
        noAudited: 0,
        inProgress: 0,
        todo: 0
    }
  };

  inclusiveIndexData = {
    you: {
        initialIndex: 0,
        auditedIndex: 0,
        lastIndex: 0,
        graduated: 0,
        isPositive: true
    },
    community: {
        initialIndex: 0,
        auditedIndex: 0,
        lastIndex: 0,
        graduated: 0,
        isPositive: true
    }
  };
  selectedProgramId: string | null = null;
  selectedICIProgramId: string | null = null;
  selectedEvolutionProgramId: string | null = null;
  showProgramsList: boolean = false;
  showICIProgramsList: boolean = false;  // Pour la section Inclusive Confidence Index
  showEvolutionProgramsList: boolean = false;  // Pour la section Evolution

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
    this.loadUserProjects();
  }


  ngAfterViewInit(): void {
    this.fetchChartData();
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
        },
        error: (error) => {
            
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
    if (!target.closest('.text-gray-400') && this.showProgramsList) {
      this.showProgramsList = false;
      this.cdr.detectChanges();
    }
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
            // Ici, response est un objet avec les clés qui sont les statuts et 
            // les valeurs qui sont des tableaux de programmes
            this.affiliatedPrograms = response || {};
            
            // Calculer le nombre total de programmes
            let total = 0;
            Object.values(this.affiliatedPrograms).forEach(programs => {
                total += Array.isArray(programs) ? programs.length : 0;
            });
            this.totalPrograms = total;
            this.totalPages = Math.ceil(this.totalPrograms / this.itemsPerPage);
            this.cdr.detectChanges();
        },
        error: (error) => {
            console.error('Erreur lors du chargement des programmes affiliés:', error);
            this.affiliatedPrograms = {};
            this.totalPrograms = 0;
            this.cdr.detectChanges();
        }
    });
  }

  paginatedPrograms(): any[] {
    // Avec la nouvelle structure, cette méthode convertit l'objet en tableau plat
    const allPrograms: any[] = [];
    Object.values(this.affiliatedPrograms).forEach(programGroup => {
      if (Array.isArray(programGroup)) {
        allPrograms.push(...programGroup);
      }
    });
    
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return allPrograms.slice(startIndex, startIndex + this.itemsPerPage);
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

  // Configurer ici pour le programme sélectionné
  selectProgram(programId: string): void {
    this.selectedProgramId = programId;
    this.showProgramsList = false;
    this.loadUserProjects();
    this.loadEvolutionData();
  }

  toggleProgramsList(): void {
    this.showProgramsList = !this.showProgramsList;
    // Fermer les autres listes lorsqu'on ouvre celle-ci
    if (this.showProgramsList) {
      this.showICIProgramsList = false;
      this.showEvolutionProgramsList = false;
    }
  }

  toggleICIProgramsList(): void {
    this.showICIProgramsList = !this.showICIProgramsList;
    // Fermer les autres listes lorsqu'on ouvre celle-ci
    if (this.showICIProgramsList) {
      this.showProgramsList = false;
      this.showEvolutionProgramsList = false;
    }
  }

  toggleEvolutionProgramsList(): void {
    this.showEvolutionProgramsList = !this.showEvolutionProgramsList;
    // Fermer les autres listes lorsqu'on ouvre celle-ci
    if (this.showEvolutionProgramsList) {
      this.showProgramsList = false;
      this.showICIProgramsList = false;
    }
  }

  loadDashboardData(): void {
        
    this.isLoading = true;
    
    this._examService.getBlock1Dashboard(this.usagerId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          // Mettre à jour les données utilisateur
          this.assessmentData.you.total = response.user.totalProjects;
          
          // Trouver les pourcentages pour les différents statuts (utilisateur)
          const userAudited = response.user.statusDistribution.find(item => item.status === 'audited') || { percentage: 0 };
          const userCompleted = response.user.statusDistribution.find(item => item.status === 'completed') || { percentage: 0 };
          const userInProgress = response.user.statusDistribution.find(item => item.status === 'in_progress') || { percentage: 0 };
          const userTodo = response.user.statusDistribution.find(item => item.status === 'todo') || { percentage: 0 };
          
          this.assessmentData.you.audited = userAudited.percentage;
          this.assessmentData.you.noAudited = userCompleted.percentage;
          this.assessmentData.you.inProgress = userInProgress.percentage;
          this.assessmentData.you.todo = userTodo.percentage;
          
          // Mettre à jour les données de la communauté
          this.assessmentData.community.total = response.global.totalProjects;
          
          // Trouver les pourcentages pour les différents statuts (global)
          const globalAudited = response.global.statusDistribution.find(item => item.status === 'audited') || { percentage: 0 };
          const globalCompleted = response.global.statusDistribution.find(item => item.status === 'completed') || { percentage: 0 };
          const globalInProgress = response.global.statusDistribution.find(item => item.status === 'in_progress') || { percentage: 0 };
          const globalTodo = response.global.statusDistribution.find(item => item.status === 'todo') || { percentage: 0 };
          
          this.assessmentData.community.audited = globalAudited.percentage;
          this.assessmentData.community.noAudited = globalCompleted.percentage;
          this.assessmentData.community.inProgress = globalInProgress.percentage;
          this.assessmentData.community.todo = globalTodo.percentage;
        },
        error: (error) => {
          console.error('Erreur lors du chargement des données du dashboard:', error);
        }
      });
  }

  loadInclusiveIndexData(): void {
    if (!this.selectedProgramId) {
      return;
    }

    this.isLoading = true;

    this._examService.getBlock2Dashboard(this.selectedProgramId, this.usagerId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          // Mettre à jour les données utilisateur (project)
          this.inclusiveIndexData.you.initialIndex = response.project.initialIndex;
          this.inclusiveIndexData.you.auditedIndex = response.project.auditedIndex;
          this.inclusiveIndexData.you.lastIndex = response.project.lastIndex;
          this.inclusiveIndexData.you.graduated = response.project.graduated;
          this.inclusiveIndexData.you.isPositive = response.project.graduated >= 0;
          
          // Mettre à jour les données de la communauté (global)
          this.inclusiveIndexData.community.initialIndex = response.global.initialIndex;
          this.inclusiveIndexData.community.auditedIndex = response.global.auditedIndex;
          this.inclusiveIndexData.community.lastIndex = response.global.lastIndex;
          this.inclusiveIndexData.community.graduated = response.global.graduated;
          this.inclusiveIndexData.community.isPositive = response.global.graduated >= 0;
        },
        error: (error) => {
          console.error('Erreur lors du chargement des données d\'index de confiance:', error);
        }
      });
  }

  // Méthode pour charger les projets de l'utilisateur
  loadUserProjects(): void {
    this._examService.getProjectByUsager(this.usagerId).pipe(
      finalize(() => {
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (response) => {
        this.userProjects = response || [];
        if (this.userProjects.length > 0) {
          this.selectedProjectId = this.userProjects[0]._id; // Sélectionner le premier projet par défaut
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors du chargement des projets:', error);
      }
    });
  }

  
  // Méthode pour charger les données d'évolution
  loadEvolutionData(): void {
    if (!this.selectedProgramId || !this.selectedProjectId) {
      // Appeler fetchChartData pour afficher les données globales quand aucun programme/projet n'est sélectionné
      this.fetchChartData();

      
    }
      else if (this.selectedProgramId && this.selectedProjectId) {
      this._examService.getBlock4Dashboard(this.selectedProgramId, this.selectedProjectId, this.usagerId)
        .pipe(
          finalize(() => {
            this.isLoading = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({
          next: (response) => {
            
            this.updateEvolutionChart();
          },
          error: (error) => {
            
            this.updateEvolutionChart();
            console.error('Erreur lors du chargement des données d\'évolution:', error);
          }
        });

    }

    this.isLoading = true;

  }

  // Méthode pour mettre à jour le graphique d'évolution
  updateEvolutionChart(): void {
    // Détruire le graphique existant s'il existe
    if (this.chart) {
      this.chart.destroy();
    }

    // Définir les mois par défaut
    const allMonths = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    
    // Initialiser les données avec des zéros pour tous les mois si aucune donnée n'est disponible
    let months = allMonths;
    let userValues = Array(12).fill(0);
    let maxValues = Array(12).fill(0);
    let minValues = Array(12).fill(0);
    let avgValues = Array(12).fill(0);

    // Si des données sont disponibles, utiliser ces données
    if (this.evolutionData.monthly && this.evolutionData.monthly.length > 0) {
      // Créer un objet pour stocker les valeurs par mois
      const monthData = {};
      allMonths.forEach(month => {
        monthData[month] = { user: 0, max: 0, min: 0, avg: 0 };
      });

      // Remplir avec les données réelles
      this.evolutionData.monthly.forEach(item => {
        if (allMonths.includes(item.month)) {
          monthData[item.month] = {
            user: item.user || 0,
            max: item.max || 0,
            min: item.min || 0,
            avg: item.avg || 0
          };
        }
      });

      // Convertir l'objet en tableaux pour le graphique
      userValues = allMonths.map(month => monthData[month].user);
      maxValues = allMonths.map(month => monthData[month].max);
      minValues = allMonths.map(month => monthData[month].min);
      avgValues = allMonths.map(month => monthData[month].avg);
    }

    const ctx = document.getElementById('chartCanvas') as HTMLCanvasElement;

    // Créer le nouveau graphique avec les données
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Moi',
            data: userValues,
            borderColor: '#d946ef', // Purple
            backgroundColor: 'rgba(217, 70, 239, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: '#d946ef',
            pointBackgroundColor: '#fff',
            fill: false,
            cubicInterpolationMode: 'monotone'
          },
          {
            label: 'Max',
            data: maxValues,
            borderColor: '#10b981', // Green
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: '#10b981',
            pointBackgroundColor: '#fff',
            fill: false,
            cubicInterpolationMode: 'monotone'
          },
          {
            label: 'Min',
            data: minValues,
            borderColor: '#ef4444', // Red
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: '#ef4444',
            pointBackgroundColor: '#fff',
            fill: false,
            cubicInterpolationMode: 'monotone',
            order: 4
          },
          {
            label: 'Moyenne',
            data: avgValues,
            borderColor: '#4f46e5', // Blue
            backgroundColor: 'rgba(79, 70, 229, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: '#4f46e5',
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
      }
    });

    this.cdr.detectChanges();
  }

  // Méthode pour sélectionner un projet
  selectProject(projectId: string): void {
    this.selectedProjectId = projectId;
    this.loadEvolutionData();
  }

  ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
        
        if (this.lifecycleChart) {
            this.lifecycleChart.destroy();
        }
  }


  
  // Projets de l'utilisateur pour le filtrage
  userProjects: any[] = [];
  selectedProjectId: string | null = null;

  // Structure des données d'évolution
  evolutionData: {
    monthly: any[];
    current: { initial: number; audited: number; last: number; };
  } = {
    monthly: [],
    current: { initial: 0, audited: 0, last: 0 }
  };
}