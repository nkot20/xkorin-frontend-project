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
import { ProjectService } from 'app/modules/admin/dashboards/project/project.service';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';
import { Observable, Subject, takeUntil } from 'rxjs';
import { UserService } from '../../../../core/user/user.service';
import { MatCardModule } from '@angular/material/card';
import { ExamService } from '../../../../core/exam/exam.service';
import { ImprintService } from '../../../../core/imprint/imprint.service';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { User } from '../../../../core/user/user.types';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TranslationService } from 'app/core/transloco/translation.service';
import { AdvancedTranslationService } from 'app/core/transloco/advanced-translation.service';
import { CommonModule } from '@angular/common';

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
    
    // Données pour le dashboard
    assessmentData = {
        you: {
            total: 10,
            audited: 10,
            noAudited: 75,
            inProgress: 25,
        },
        community: {
            total: 25,
            audited: 35,
            noAudited: 55,
            inProgress: 10,
        }
    };
    
    inclusiveIndexData = {
        you: {
            value: 3567,
            change: 25,
            isPositive: true
        },
        community: {
            value: 1200,
            change: 25,
            isPositive: false
        }
    };
    
    totalPrograms: number = 12;
    currentPage: number = 1;
    
    private lifecycleChart: Chart;

    /**
     * Constructor
     */
    constructor(
        private _projectService: ProjectService,
        private _router: Router,
        private _userService: UserService,
        private _examService: ExamService,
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
        
        // Charger les programmes affiliés (simulés pour l'exemple)
        this.loadAffiliatedPrograms();
        
        // Charger les traductions
        this.translationService.loadTranslations(
            this.translationService.getCurrentLang()
        );
        this.advancedTranslationService.watchComponentChanges('ProjectComponent');
    }
    
    ngAfterViewInit(): void {
        // Initialiser le graphique du cycle de vie après le rendu de la vue
        this.initLifecycleChart();
    }

    // Chargement des programmes affiliés (simulation)
    loadAffiliatedPrograms(): void {
        this.affiliatedPrograms = Array(3).fill(0).map((_, index) => ({
            id: index + 1,
            name: 'Programs of Diaspora Kitchen (PDK)',
            icon: 'restaurant'
        }));
    }
    
    // Initialisation du graphique du cycle de vie
    initLifecycleChart(): void {
        const canvas = this.chartCanvas.nativeElement as HTMLCanvasElement;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        
        const data1 = [1, 1.5, 2, 4.5, 4, 5, 6, 6.2, 6.5, 6, 6.2, 6.5];
        const data2 = [1, 2, 3.8, 3, 4.5, 5.2, 7, 6, 5, 5.5, 7.5, 8];
        const data3 = [1, 1.2, 1.5, 2, 2.5, 3, 2, 3.8, 4.5, 4.2, 6, 7.5];
        
        this.lifecycleChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'Serie 1',
                        data: data1,
                        borderColor: 'rgb(75, 192, 192)',
                        backgroundColor: 'rgba(75, 192, 192, 0.2)',
                        borderWidth: 2,
                        tension: 0.4,
                    },
                    {
                        label: 'Serie 2',
                        data: data2,
                        borderColor: 'rgb(153, 102, 255)',
                        backgroundColor: 'rgba(153, 102, 255, 0.2)',
                        borderWidth: 2,
                        tension: 0.4,
                    },
                    {
                        label: 'Serie 3',
                        data: data3,
                        borderColor: 'rgb(255, 99, 132)',
                        backgroundColor: 'rgba(255, 99, 132, 0.2)',
                        borderWidth: 2,
                        tension: 0.4,
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 10,
                        ticks: {
                            stepSize: 1
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                },
                elements: {
                    point: {
                        radius: 0
                    }
                }
            } as ChartConfiguration['options']
        });
        
        this.cdr.detectChanges();
    }

    // Gestion du suivi de l'avatar avec le curseur
    onMouseMove(event: MouseEvent): void {
        if (!this.chartContainer) return;
    
        const rect = this.chartContainer.nativeElement.getBoundingClientRect();
        const cursorX = event.clientX - rect.left;
        const cursorY = event.clientY - rect.top;
    
        // Ajustement pour que l'image suive le centre du curseur
        this.avatarX = cursorX - 24; // Décalage pour centrer l'image
        this.avatarY = cursorY - 24;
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