import { AsyncPipe, CurrencyPipe, NgClass, NgFor, NgIf } from '@angular/common';
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    OnDestroy,
    OnInit,
    ViewEncapsulation,
    AfterViewInit,
    ElementRef,
    ViewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { Router } from '@angular/router';
import { TranslocoModule } from '@ngneat/transloco';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';
import { Observable, Subject, takeUntil, forkJoin } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { User } from '../../../../core/user/user.types';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TranslationService } from 'app/core/transloco/translation.service';
import { AdvancedTranslationService } from 'app/core/transloco/advanced-translation.service';
import { CommonModule } from '@angular/common';
//Services
import { ProgramService } from 'app/core/program/program.service';
import { UserService } from '../../../../core/user/user.service';
import { ImprintService } from '../../../../core/imprint/imprint.service';
import { ExamService } from '../../../../core/exam/exam.service';
import { ProjectService } from 'app/modules/admin/dashboards/project/project.service';
import { Program } from 'app/core/program/program.types';

Chart.register(...registerables);

@Component({
    selector: 'project',
    templateUrl: './project.component.html',
    styleUrls: ['./project.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [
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
        CommonModule
    ],
})
export class ProjectComponent implements OnInit, OnDestroy, AfterViewInit {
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
    isLoading = true;
    isLoadingInfosDetails = true;
    totalAmount: number = 0;
    imprintsNames: string[] = [];
    lastIndex: number = 0;
    averageIndex: number = 0;
    programs$: Observable<Program[]>;
    usagerId: string = localStorage.getItem('usagerId');
    
    // Données pour le dashboard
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
    pageSize: number = 3; // Nombre de programmes par page
    
    private lifecycleChart: Chart;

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
        private cdr: ChangeDetectorRef,
        private translationService: TranslationService,
        private advancedTranslationService: AdvancedTranslationService
    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {
        // Récupérer les informations utilisateur
        this.user$ = this._userService.user$;
        this.user = this._userService.userValue;
        
        // Charge data for the dashboard
        this.loadAffiliatedPrograms();
        this.loadDashboardData();
        this.loadInclusiveIndexData();
        
        // Charger les traductions
        this.translationService.loadTranslations(
            this.translationService.getCurrentLang()
        );
        this.advancedTranslationService.watchComponentChanges('ProjectComponent');
        this.advancedTranslationService.watchComponentChanges('common');
        this.advancedTranslationService.watchComponentChanges('dashboard');
    }
    
    ngAfterViewInit(): void {
    // Initialiser le graphique du cycle de vie après le rendu de la vue
    this.fetchChartData();
    }

    fetchChartData(): void {
        // Récupération des données max et min
        this._examService.getGlobalMonthlyMaxCci().subscribe((maxData) => {
            this._examService.getGlobalMonthlyMinCci().subscribe((minData) => {
                this._examService.getGlobalMonthlyUsagerCci(this.usagerId).subscribe((userCciData) => {
                    this._examService.getGlobalMonthlyAvgCci().subscribe((globalAvgData) => {
                        this.initLifecycleChart(maxData, minData, userCciData, globalAvgData);
                    });
                });
            });
        });
    }
    
    initLifecycleChart(maxData: any[], minData: any[], userCciData: any[], globalAvgData: any[]): void {
        const ctx = document.getElementById('lifecycleChart') as HTMLCanvasElement;
    
        // Fusion des mois uniques
        const months = Array.from(new Set([
            ...maxData.map(d => d.month),
            ...minData.map(d => d.month),
            ...userCciData.map(d => d.month),
            ...globalAvgData.map(d => d.month)
        ])).sort();
    
        // Extraction des valeurs associées aux mois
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
                        backgroundColor: 'rgba(75, 192, 192, 0.2)',
                        borderWidth: 2,
                        tension: 0.4
                    },
                    {
                        label: 'Min CCI',
                        data: minCciValues,
                        borderColor: 'rgb(255, 83, 73)',
                        backgroundColor: 'rgba(255, 99, 132, 0.2)',
                        borderWidth: 2,
                        tension: 0.4
                    },
                    {
                        label: 'CCI Utilisateur',
                        data: userCciValues,
                        borderColor: 'rgb(139, 0, 139)',
                        backgroundColor: 'rgba(54, 162, 235, 0.2)',
                        borderWidth: 2,
                        tension: 0.4
                    },
                    {
                        label: 'CCI Global Moyenne',
                        data: globalAvgValues,
                        borderColor: 'rgb(10, 10, 26)',
                        backgroundColor: 'rgba(255, 206, 86, 0.2)',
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
    

    // Chargement des programmes affiliés (simulation)
    loadAffiliatedPrograms(): void {
        this._programService.getAffiliatedProgramsByUsagerId(this.usagerId).subscribe({
            next: (response) => {
                console.log("Réponse API:", response); // 🔍 Vérifier la réponse
    
                if (response && typeof response === 'object') {
                    // Extraire les tableaux de l'objet de réponse
                    const programsArray = Object.values(response).flat();
    
                    if (Array.isArray(programsArray)) {
                        this.affiliatedPrograms = programsArray.map((program: any) => ({
                            id: program._id,
                            name: program.name || 'Unknown Program', // Si 'name' n'existe pas, utiliser 'status'
                            icon: program.logoProgram || 'help',
                            status: program.status
                        }));
                        this.totalPrograms = this.affiliatedPrograms.length;
                    } else {
                        console.error("Le format extrait n'est pas un tableau :", programsArray);
                    }
                } else {
                    console.error("Format de réponse inattendu :", response);
                }
            },
            error: (error) => {
                console.error('Erreur lors du chargement des programmes affiliés :', error);
            }
        });
    }
    
    loadDashboardData(): void {
        this._examService.getTotalExamForUsager(this.usagerId).subscribe({
        next: (response) => {
            this.assessmentData.you.total = response.count ?? 0;
        },
        error: (error) => {
            console.error("Erreur lors du chargement du nombre total d'examens de l'usager :", error);
        }
        });

        this._examService.getTotalCountExamForPopulation().subscribe({
        next: (response) => {
            this.assessmentData.community.total = response.totalEvaluations ?? 0;
        },
        error: (error) => {
            console.error("Erreur lors du chargement du nombre total d'examens de la communauté :", error);
        }
        });

        this._examService.getAuditPercentage().subscribe({
        next: (response) => {
            this.assessmentData.community.audited = response.auditedPercentage;
            this.assessmentData.community.noAudited = response.nonAuditedPercentage;
            this.assessmentData.community.inProgress = 100 - (this.assessmentData.community.audited + this.assessmentData.community.noAudited);
        },
        error: (error) => {
            console.error("Erreur lors du chargement des pourcentages d'audit :", error);
        }
        });

        
        this._examService.getUsagerAuditPercentage(this.usagerId).subscribe({
            next: (response) => {
                this.assessmentData.you.audited = response.auditedPercentage;
                this.assessmentData.you.noAudited = response.nonAuditedPercentage;
                this.assessmentData.you.inProgress = 100 - (this.assessmentData.you.audited + this.assessmentData.you.noAudited);
            },
            error: (error) => {
                console.error("Erreur lors du chargement des pourcentages d'audit pour l'usager :", error);
            }
            });
        }

    selectProgram(programId: string): void {
        this.selectedProgramId = programId;
        console.log('selectedProgram :', this.selectedProgramId);
        console.log('programId :', programId);
        this.loadInclusiveIndexData();
    }
    
    loadInclusiveIndexData(): void {
    
        this._examService.getValueIndiceUsagerByProgram(this.usagerId, this.selectedProgramId).subscribe({
            next: (response) => {
                this.inclusiveIndexData.you.value = response.totalCci ?? 0;
                this.inclusiveIndexData.you.change = response.averageCci ?? 0;
                this.inclusiveIndexData.you.isPositive = response.averageCci >= 0;
                //console.log()
                console.log('inclusiveIndexData.you.value :', this.inclusiveIndexData.you.value)
                console.log('inclusiveIndexData.you.change :', this.inclusiveIndexData.you.change);
                console.log('inclusiveIndexData.you.isPositive :', this.inclusiveIndexData.you.isPositive);
            },
            error: (error) => {
                console.error("Erreur lors du chargement de l'indice d'inclusion de l'usager :", error);
            }
        });
    
        this._examService.getValueIndicePopulationByProgram(this.selectedProgramId).subscribe({
            next: (response) => {
                this.inclusiveIndexData.community.value = response.indice ?? 0;
                this.inclusiveIndexData.community.change = 0; 
                this.inclusiveIndexData.community.isPositive = response.indice >= 0;
                //console.log()
                console.log('inclusiveIndexData.community.value :', this.inclusiveIndexData.community.value)
                console.log('inclusiveIndexData.community.change :', this.inclusiveIndexData.community.change);
                console.log('inclusiveIndexData.community.isPositive :', this.inclusiveIndexData.community.isPositive);
            },
            error: (error) => {
                console.error("Erreur lors du chargement de l'indice d'inclusion de la communauté :", error);
            }
        });
    }
    






    // Gestion du suivi de l'avatar avec le curseur
    onMouseMove(event: MouseEvent): void {
        if (!this.lifecycleChart || !this.chartContainer) return;
    
        const chart = this.lifecycleChart;
        const canvas = chart.canvas;
        const rect = canvas.getBoundingClientRect();
    
        const cursorX = event.clientX - rect.left;
        const cursorY = event.clientY - rect.top;
    
        const points = chart.getElementsAtEventForMode(event, 'nearest', { intersect: false }, false);
    
        if (points.length) {
            const point = points[0];
            const datasetIndex = point.datasetIndex;
            const dataIndex = point.index;
    
            const meta = chart.getDatasetMeta(datasetIndex);
            const model = meta.data[dataIndex];
    
            if (model) {
                this.avatarX = model.x - 24;
                this.avatarY = model.y - 24;
    
                this.cdr.detectChanges(); // 🔄 Force la mise à jour de l’affichage
            }
        } else {
            this.avatarX = cursorX - 24;
            this.avatarY = cursorY - 24;
            this.cdr.detectChanges(); // 🔄
        }
    }
    
    


    paginatedPrograms(): any[] {
        const startIndex = (this.currentPage - 1) * this.pageSize;
        return this.affiliatedPrograms.slice(startIndex, startIndex + this.pageSize);
    }

    changePage(direction: number): void {
        const newPage = this.currentPage + direction;
        if (newPage >= 1 && newPage <= Math.ceil(this.totalPrograms / this.pageSize)) {
            this.currentPage = newPage;
        }
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
        
        // Détruire le graphique pour éviter les fuites de mémoire
        if (this.lifecycleChart) {
            this.lifecycleChart.destroy();
        }
    }
}