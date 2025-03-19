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
    HostListener,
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
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs/operators';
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
    isLoading: boolean = true;
    isLoadingInfosDetails = true;
    totalAmount: number = 0;
    imprintsNames: string[] = [];
    lastIndex: number = 0;
    averageIndex: number = 0;
    programs$: Observable<Program[]>;
    usagerId: string = localStorage.getItem('usagerId');
    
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
    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    ngOnInit(): void {
        this.user$ = this._userService.user$;
        this.user = this._userService.userValue;
        
        this.loadAffiliatedPrograms();
        this.loadDashboardData();
        this.loadInclusiveIndexData();
        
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
        this.isLoading = true;
    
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
    
                this.cdr.detectChanges();
            }
        } else {
            this.avatarX = cursorX - 24;
            this.avatarY = cursorY - 24;
            this.cdr.detectChanges();
        }
    }
    
    
    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
        
        if (this.lifecycleChart) {
            this.lifecycleChart.destroy();
        }
    }
}