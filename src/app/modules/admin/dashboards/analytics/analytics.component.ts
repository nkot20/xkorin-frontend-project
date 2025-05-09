import {AsyncPipe, DecimalPipe, NgFor, NgIf} from '@angular/common';
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    OnDestroy,
    OnInit,
    ViewEncapsulation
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
import {ImprintService} from "../../../../core/imprint/imprint.service";
import {MatCardModule} from "@angular/material/card";
import {TranslocoModule} from "@ngneat/transloco";
import {MatSelectModule} from "@angular/material/select";

@Component({
    selector       : 'analytics',
    templateUrl    : './analytics.component.html',
    styleUrls      : ['./analytics.component.scss'],
    encapsulation  : ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone     : true,
    imports: [MatButtonModule, MatIconModule, MatMenuModule, MatButtonToggleModule, NgApexchartsModule, MatTooltipModule, NgFor, DecimalPipe, AsyncPipe, MatCardModule, NgIf, TranslocoModule, MatSelectModule],
})
export class AnalyticsComponent implements OnInit, OnDestroy
{
    data: any;
    infosDetails: any;
    private _unsubscribeAll: Subject<any> = new Subject<any>();
    user$: Observable<any>;
    user: User;
    exams: any[];
    examsXkorin: any[];
    isLoading = false; // Changé à false pour les données statiques
    isLoadingXkorin = false; // Changé à false pour les données statiques
    isLoadingInfosDetails = false; // Changé à false pour les données statiques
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
    
    // Resources to Needs Ratio
    resourcesRatio: number = 0.40;
    resourcesRatioPercentage: string = '40.0%';
    allocatedResources: number = 75000;
    estimatedNeeds: number = 95000;
    auditedResources: number = 95000;
    resourceCoverage: number = 79.0; // Pour le texte d'analyse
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
    
    // Comparison chart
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
        private cdr: ChangeDetectorRef
    )
    {
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void
    {
        // Get the data
        this._projectService.data$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((data) =>
            {
                // Store the data
                this.data = data;
            });

        this.user$ = this._userService.user$;
        this.user = this._userService.userValue;

        // Initialiser les données statiques
        this.initStaticData();
        
        // Mock des données réelles
        this.exams = this.generateMockExams(25);
        this.examsXkorin = this.generateMockExams(50);
        this.totalAmount = this.exams.reduce((sum, item) => sum + item.amount, 0);
        this.totalAmountXkorin = this.examsXkorin.reduce((sum, item) => sum + item.amount, 0);
        
        // Générer les graphiques
        this.renderChartAssessmentEvolution(this.exams);
        this.renderChartAssessmentEvolutionXkorin(this.examsXkorin);
        this.renderResourcesRatioChart();
        this.renderComparisonChart();
        
        // S'assurer que les ticks pour l'axe Y sont définis
        if (!this.chartYAxisTicks || this.chartYAxisTicks.length === 0) {
            this.chartYAxisTicks = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
        }
        
        this.cdr.detectChanges();
    }

    /**
     * Initialise les données statiques pour le dashboard
     */
    initStaticData(): void {
        // Rien à faire, les données sont déjà définies comme propriétés statiques
    }
    
    /**
     * Génère des examens factices pour la démonstration
     */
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

        exams.forEach(item => {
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
                categories: monthNames
            },
            yaxis: {
                min: 0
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

        exams.forEach(item => {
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
                categories: monthNames
            },
            yaxis: {
                min: 0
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
     * Génère le graphique Resources to Needs Ratio
     */
    renderResourcesRatioChart(): void {
        // Données pour comparer les programmes entreprenariat vs autres programmes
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
    
    /**
     * Génère le graphique de comparaison
     */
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
    ngOnDestroy(): void
    {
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
    trackByFn(index: number, item: any): any
    {
        return item.id || index;
    }
}
