import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ProjetsService } from 'app/core/projects/project.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { Exam } from 'app/core/exam/exam.types';
import { FeatureFlagsService } from 'app/core/feature-flags/feature-flags.service';
import { FEATURE_FLAGS } from 'app/core/feature-flags/feature-flags.config';
import { AuthService } from 'app/core/auth/auth.service';

export interface Assessment {
    id: string;
    date: string;
    objective: string;
    institution: string;
    program: string;
    programId: string;
    amount: number;
    status: 'todo' | 'in_progress' | 'completed';
    progress: number;
}

/**
 * Interface representing a project in the system
 */
interface Project {
    _id: string; // Unique identifier for the project
    date: string; // Project creation date
    name: string; // Project name
    description: string; // Project description
    status: 'Completed' | 'In Progress'; // Project status
    score: number | string; // Project score
    category: string; // Project category
    hasPrograms?: boolean; // Flag indicating if project has associated programs
    relatedPrograms?: RelatedProgram[]; // List of programs associated with the project
}

/**
 * Interface representing a program associated with a project
 */
interface RelatedProgram {
    program: string; // Program name
    initIndex: number; // Initial index value
    firstAuditedIndex: number | string; // First audit index value
    lastAuditedIndex: number | string; // Last audit index value
    lastModificationDate: string; // Date of last modification
}

/**
 * Component for displaying and managing the list of projects
 */
@Component({
    selector: 'app-project-list',
    standalone: true,
    imports: [CommonModule, MatIconModule],
    templateUrl: './project-list.component.html',
    styleUrls: ['./project-list.component.scss'],
})
export class ProjectListComponent implements OnInit, OnDestroy {
    // feature-flags
    isProjectListEnabled = false;
    // Flag definituion for the template
    isProjectCreationEnabled$ = this.featureFlagsService.isEnabled$(
        FEATURE_FLAGS.PROJECT_CREATION
    );
    isProjectDetailsEnabled$ = this.featureFlagsService.isEnabled$(
        FEATURE_FLAGS.PROJECT_DETAILS
    );
    isProjectListEnabled$ = this.featureFlagsService.isEnabled$(
        FEATURE_FLAGS.PROJECT_LIST
    );
    isProjectAssessmentEnabled$ = this.featureFlagsService.isEnabled$(
        FEATURE_FLAGS.PROJECT_ASSESSMENT
    );
    isProjectRenewalEnabled$ = this.featureFlagsService.isEnabled$(
        FEATURE_FLAGS.PROJECT_ASSESSMENT_RENEWAL
    );
    isProjectContinueEnabled$ = this.featureFlagsService.isEnabled$(
        FEATURE_FLAGS.PROJECT_CONTINUE_ASSESSMENT
    );

    // getter usagerId
    get currentUsagerId(): string {
        return this.authService.usagerId;
    }

    // Component state
    expandedProject: Project | null = null; // Currently expanded project
    projects: Project[] = []; // List of all projects
    loading: boolean = false; // Loading state indicator
    error: string | null = null; // Error message if any
    private loadingPrograms: { [key: string]: boolean } = {}; // Loading state for each project's programs
    isEmpty: boolean = false;

    // For tracking data changes and subscriptions
    private lastLoadTime: number = 0;
    private subscriptions: Subscription[] = [];
    private dataVersion: string = '';

    constructor(
        private projetService: ProjetsService,
        private router: Router,
        private featureFlagsService: FeatureFlagsService,
        private authService: AuthService
    ) {}

    /**
     * Initialize the component by loading projects
     */
    ngOnInit(): void {
        // Verify if the flag of the fonctionality is active
        this.isProjectListEnabled =
            this.featureFlagsService.isEnabled('PROJECT_LIST');

        // only load projects if the flag of the fonctionality is active and the user is authenticated
        if (this.isProjectListEnabled && this.currentUsagerId) {
            this.checkAndLoadProjects();
        }
    }

    /**
     * Clean up subscriptions when component is destroyed
     */
    ngOnDestroy(): void {
        this.subscriptions.forEach((sub) => sub.unsubscribe());
    }

    /**
     * Check if projects need to be reloaded and load if necessary
     */
    checkAndLoadProjects(): void {
        const currentTime = Date.now();

        // Check if we need to reload data
        // Reload if:
        // 1. No data is loaded yet
        // 2. Data is older than 5 minutes
        // 3. Data version has changed (handled by service)
        if (
            this.projects.length === 0 ||
            currentTime - this.lastLoadTime > 5 * 60 * 1000 ||
            this.projetService.hasDataChanged(this.dataVersion)
        ) {
            this.loadProjects();
        }
    }

    /**
     * Load all projects for the current user
     */
    loadProjects(): void {
        this.loading = true;

        // Unsubscribe from previous subscriptions
        this.subscriptions.forEach((sub) => sub.unsubscribe());
        this.subscriptions = [];

        // Load project data
        this.projetService.getUserProjects(this.currentUsagerId);

        // Subscribe to state changes
        const projectSub = this.projetService.projects$.subscribe(
            (projects) => {
                // Format dates for each project
                this.projects = projects.map((project) => ({
                    ...project,
                    date: this.formatDate(project.date),
                }));
                this.isEmpty = this.projects.length === 0;
                this.lastLoadTime = Date.now();
                this.dataVersion = this.projetService.getCurrentDataVersion();
            }
        );

        const loadingSub = this.projetService.loading$.subscribe((loading) => {
            this.loading = loading;
        });

        const errorSub = this.projetService.error$.subscribe((error) => {
            this.error = error;
        });

        this.subscriptions.push(projectSub, loadingSub, errorSub);
    }

    /**
     * Toggle the expansion state of a project
     * @param project The project to toggle
     */
    toggleExpand(project: Project): void {
        if (this.expandedProject === project) {
            this.expandedProject = null;
            return;
        }

        this.expandedProject = project;
        if (!project.relatedPrograms) {
            this.loadingPrograms[project._id] = true;
            const programSub = this.projetService
                .getProjectPrograms(this.currentUsagerId, project._id)
                .subscribe({
                    next: (programs) => {
                        project.relatedPrograms = programs;
                        this.loadingPrograms[project._id] = false;
                    },
                    error: (error) => {
                        console.error('Error loading programs:', error);
                        this.loadingPrograms[project._id] = false;
                    },
                });

            this.subscriptions.push(programSub);
        }
    }

    /**
     * Check if programs are currently loading for a project
     * @param projectId The ID of the project to check
     * @returns Boolean indicating if programs are loading
     */
    isLoadingPrograms(projectId: string): boolean {
        return this.loadingPrograms[projectId] || false;
    }

    /**
     * Get CSS classes for project status
     * @param status The project status
     * @returns CSS classes for styling
     */
    getStatusClass(status: string): string {
        return status === 'Completed'
            ? 'bg-green-100 text-green-800'
            : 'bg-orange-100 text-orange-800';
    }

    /**
     * Get CSS classes for project category
     * @param category The project category
     * @returns CSS classes for styling
     */
    getIndexCategoryClass(category: string): string {
        return category === 'ULTIMATE'
            ? 'bg-blue-100 text-blue-800'
            : 'bg-gray-100 text-gray-800';
    }

    /**
     * Open the modal for creating a new project
     * FEATURE FLAG ADDED-------------------
     */
    openProjetModal(): void {
        // only open if the flag of this fonctionality is active
        if (
            this.featureFlagsService.isEnabled(FEATURE_FLAGS.PROJECT_CREATION)
        ) {
            const modalSub = this.projetService
                .openProjetCreationModal()
                .subscribe((result) => {
                    if (result) {
                        this.loadProjects(); // Reload the list after creation
                    }
                });

            this.subscriptions.push(modalSub);
        }
    }

    /**
     * Format a date string to a more readable format
     * @param dateString The date string to format
     * @returns Formatted date string
     */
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

    /**
     * View project details
     * @param project project to see
     * FEATURE FLAGS ADDED----------------------------
     */
    ViewProjectDetails(project: Project) {
        if (this.featureFlagsService.isEnabled(FEATURE_FLAGS.PROJECT_DETAILS)) {
            this.router.navigate(['/project/details', project._id]);
        }
    }

    /**
     * start project assessment
     * @param exam exam to do
     */
    startAssessment(exam: Exam) {
        this.router.navigate(['/assessment/quiz', exam._id]);
    }

    /**
     * Continue project assessment
     * @param exam The assessment to continue
     */
    continueAssessment(exam: Exam) {
        localStorage.setItem(
            'currentExam',
            JSON.stringify({
                _id: exam._id,
                projectId: exam.projectId,
                audited: exam.progress === 100,
                status: exam.status,
            })
        );

        this.router.navigate(['/assessment/quiz', exam._id]);
    }
}
