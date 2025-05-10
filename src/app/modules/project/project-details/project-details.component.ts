import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProjetsService } from 'app/core/projects/project.service';
import { Project, ProgramProject } from 'app/core/projects/project.types';
import {
    BehaviorSubject,
    Observable,
    Subscription,
    catchError,
    finalize,
    map,
    of,
    switchMap,
    tap,
} from 'rxjs';

@Component({
    selector: 'app-project-details',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatTabsModule, RouterModule],
    templateUrl: './project-details.component.html',
    styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit, OnDestroy {
    private projectId: string = '';
    private usagerId: string = '679917d59a6df9f8e491f65e'; // To be replaced with actual user ID
    private subscriptions: Subscription[] = [];

    // Observables for template consumption - Using service's observables directly
    projectDetails$: Observable<any>;
    projectPrograms$: Observable<any[]>;
    projectAssessment$: Observable<any>;

    // Loading states
    projectLoading$: Observable<boolean>;
    programsLoading$: Observable<boolean>;
    assessmentLoading$: Observable<boolean>;

    // Error states
    projectError$: Observable<string | null>;
    programsError$: Observable<string | null>;
    assessmentError$: Observable<string | null>;

    // Active tab index
    activeTabIndex = 0;

    // Chart data for Assessment tab
    chartData: any[] = [];

    // Mock data for Assessment tab (Tab 2) - Since we don't have an API yet
    assessmentData = {
        referenceIndex: {
            value: 2980,
            change: 25,
            category: 'ULTIMATE',
            lastUpdate: '22/01/2025',
            status: 'Completed',
        },
        imprints: [
            {
                name: 'Vulnerability Imprint',
                score: 2980,
                category: 'ULTIMATE',
            },
            {
                name: 'Training Imprint',
                score: 2980,
                category: 'ULTIMATE',
            },
            {
                name: 'Entrepreneurship Imprint',
                score: 2980,
                category: 'ULTIMATE',
            },
            {
                name: 'Modernization Imprint',
                score: 2980,
                category: 'ULTIMATE',
            },
            {
                name: 'Well being Imprint',
                score: 2980,
                category: 'ULTIMATE',
            },
        ],
    };

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private projectService: ProjetsService
    ) {
        // Initialize observables from service
        this.projectDetails$ = this.projectService.projectDetails$;
        this.projectPrograms$ = this.projectService.projectPrograms$;
        this.projectAssessment$ = this.projectService.projectAssessment$;
        this.projectLoading$ = this.projectService.projectLoading$;
        this.programsLoading$ = this.projectService.programsLoading$;
        this.assessmentLoading$ = this.projectService.assessmentLoading$;
        this.projectError$ = this.projectService.projectError$;
        this.programsError$ = this.projectService.programsError$;
        this.assessmentError$ = this.projectService.assessmentError$;
    }

    ngOnInit(): void {
        // Clear any previous project data
        this.projectService.clearProjectDetails();

        // Get project ID from route params
        const routeSub = this.route.params.subscribe((params) => {
            this.projectId = params['id'];
            if (this.projectId) {
                // Load initial tab data (General Information)
                this.loadTabData(0);
            }
        });

        this.subscriptions.push(routeSub);
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach((sub) => sub.unsubscribe());
        this.projectService.clearProjectDetails();
    }

    /**
     * Load data based on selected tab
     * @param tabIndex The index of the selected tab
     */
    loadTabData(tabIndex: number): void {
        switch (tabIndex) {
            case 0: // General Information
                this.loadProjectDetails();
                break;
            case 1: // Assessment
                this.loadProjectAssessment();
                break;
            case 2: // Affiliated Programs
                this.loadProjectPrograms();
                break;
            default:
                break;
        }
    }

    /**
     * Load project details data (for Tab 1)
     */
    loadProjectDetails(): void {
        const detailsSub = this.projectService
            .getProjectById(this.projectId)
            .subscribe({
                error: (error) => {
                    console.error(
                        'Error in component while loading project details:',
                        error
                    );
                },
            });

        this.subscriptions.push(detailsSub);
    }

    /**
     * Load project assessment data (for Tab 2)
     */
    loadProjectAssessment(): void {
        const assessmentSub = this.projectService
            .getProjectAssessment(this.projectId)
            .subscribe({
                next: (data) => {
                    // Process chart data if needed
                    if (data && data.evolution && data.evolution.monthly) {
                        this.chartData = data.evolution.monthly.map(
                            (item: any) => ({
                                name: item.month,
                                avg: item.avg,
                                user: item.user,
                            })
                        );
                    }
                },
                error: (error) => {
                    console.error(
                        'Error in component while loading project assessment:',
                        error
                    );
                },
            });

        this.subscriptions.push(assessmentSub);
    }

    /**
     * Load project programs data (for Tab 3)
     */
    loadProjectPrograms(): void {
        const programsSub = this.projectService
            .getProjectPrograms(this.usagerId, this.projectId)
            .subscribe({
                error: (error) => {
                    console.error(
                        'Error in component while loading project programs:',
                        error
                    );
                },
            });

        this.subscriptions.push(programsSub);
    }

    // Navigation methods
    goBack(): void {
        this.router.navigate(['/project/list']);
    }

    // Tab change handler
    onTabChange(index: number): void {
        this.activeTabIndex = index;
        this.loadTabData(index);
    }

    // Button actions
    modifyProject(): void {
        // Implement project modification logic
        console.log('Modify project', this.projectId);
    }

    renewIndex(): void {
        // Implement index renewal logic
        console.log('Renew index', this.projectId);
    }

    getIndexCategoryClass(category: string): string {
        switch (category?.toUpperCase()) {
            case 'ULTIMATE':
                return 'bg-blue-100 text-blue-800';
            case 'EXPLORER':
                return 'bg-green-100 text-green-800';
            case 'PRACTITIONER':
                return 'bg-purple-100 text-purple-800';
            case 'MASTER':
                return 'bg-orange-100 text-orange-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    }

    getStatusClass(status: string): string {
        return status?.toLowerCase() === 'completed'
            ? 'bg-green-100 text-green-800'
            : 'bg-orange-100 text-orange-800';
    }

    formatDate(dateString: string): string {
        if (!dateString) return '';

        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;

        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    }

    // Calculate progress bar width based on index value
    getProgressWidth(value: number): string {
        // Assuming max value is 3000
        const maxValue = 3000;
        const percent = (value / maxValue) * 100;
        return `${Math.min(percent, 100)}%`;
    }
}
