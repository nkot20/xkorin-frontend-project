import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { ProjetsService } from 'app/core/projects/project.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { Exam } from 'app/core/exam/exam.types';
import { FeatureFlagsService } from 'app/core/feature-flags/feature-flags.service';
import { FEATURE_FLAGS } from 'app/core/feature-flags/feature-flags.config';
import { AuthService } from 'app/core/auth/auth.service';
import { ExamService } from 'app/core/exam/exam.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import {
    EmptyStateComponent,
    EmptyStateButton,
} from 'app/modules/shared/empty-state';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';

export interface Assessment {
    id: string;
    date: string;
    objective: string;
    institution: string;
    program: string;
    programId: string;
    amount: number;
    status: 'todo' | 'in progress' | 'completed';
    progress: number;
}

/**
 * Interface representing a project in the system
 */
interface Project {
    _id: string; // Unique identifier for the project
    date: string; // Project creation date
    title: string; // Project name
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
    imports: [
        CommonModule,
        MatIconModule,
        MatSnackBarModule,
        FormsModule,
        MatSelectModule,
        MatFormFieldModule,
        EmptyStateComponent,
        PageErrorComponent,
    ],
    templateUrl: './project-list.component.html',
    styleUrls: ['./project-list.component.scss'],
})
export class ProjectListComponent implements OnInit, OnDestroy {
    // feature-flags
    isProjectListEnabled = false;
    // Flag definition for the template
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
    filteredProjects: Project[] = []; // Filtered list of projects
    loading: boolean = false; // Loading state indicator
    error: string | null = null; // Error message if any
    private loadingPrograms: { [key: string]: boolean } = {}; // Loading state for each project's programs
    isEmpty: boolean = false;

    // Search and filter properties
    searchTerm: string = ''; // Search term for project names
    selectedStatus: string = 'all'; // Selected status filter
    selectedDateFilter: string = 'all'; // Selected date filter
    availableStatuses: string[] = ['all', 'Completed', 'In progress']; // Available status options
    dateFilterOptions = [
        { value: 'all', label: 'All dates' },
        { value: 'today', label: 'today' },
        { value: 'week', label: 'This week' },
        { value: 'month', label: 'This month' },
        { value: 'year', label: 'This year' },
    ];

    // For tracking data changes and subscriptions
    private lastLoadTime: number = 0;
    private subscriptions: Subscription[] = [];
    private dataVersion: string = '';

    // To know if filter is apply
    applyFilter: boolean;

    // Pagination properties ****************
    currentPage: number = 1;
    itemsPerPage: number = 5;
    totalPages: number = 0;
    paginatedProjects: Project[] = [];

    // Empty state configuration
    emptyStateConfig = {
        title: 'Create Your First Project',
        description:
            'Start by creating your first project to document your innovative ideas. Once created, you can evaluate it across key impact areas to build credibility, earn validation certificates, and strengthen your position for funding opportunities with confidence.',
        illustration:
            'assets/images/illustration/empty-state-illustration 1.svg',
        illustrationAlt: 'Project creation illustration',
        button: {
            text: 'Create Your First Project',
            icon: 'add',
            cssClass: 'bg-green-600 hover:bg-green-700',
            enabled: true,
        } as EmptyStateButton,
    };

    constructor(
        private projetService: ProjetsService,
        private router: Router,
        private featureFlagsService: FeatureFlagsService,
        private authService: AuthService,
        private examService: ExamService,
        private snackBar: MatSnackBar,
        private readonly _errorHandlingService: ErrorHandlingService
    ) {
        // Initialize applyFilter to false by default
        this.applyFilter = false;
    }

    /**
     * Initialize the component by loading projects
     */
    ngOnInit(): void {
        // Verify if the flag of the functionality is active
        this.isProjectListEnabled =
            this.featureFlagsService.isEnabled('PROJECT_LIST');

        // only load projects if the flag of the functionality is active and the user is authenticated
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
        this.applyFilter = false;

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
                this.applyFilters(); // Apply filters after loading projects
                this.lastLoadTime = Date.now();
                this.dataVersion = this.projetService.getCurrentDataVersion();
            },
            (error) => {
                // Use service to manage error
                this.error =
                    this._errorHandlingService.processError(error).message;
                // Ensure isEmpty is set correctly even on error
                this.isEmpty = this.projects.length === 0;
                this.loading = false;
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
        // only open if the flag of this functionality is active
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

    // clear localStorage
    private clearLocalStorage(): void {
        localStorage.removeItem('currentExam');
    }

    /**
     * start project assessment
     * @param exam exam to do
     */
    startAssessment(projectId: string) {
        // firstly verify if an exam exist for this project
        this.projetService.getProjectAssessment(projectId).subscribe({
            next: (exam) => {
                if (exam) {
                    this.clearLocalStorage();
                    localStorage.setItem(
                        'currentExam',
                        JSON.stringify(exam.examId)
                    );
                    this.router.navigate([
                        'project/details/assessment/quiz',
                        exam.examId,
                    ]);
                } else {
                    // if any exam, create it
                    this.createNewExam(projectId);
                }
            },
            error: (error) => {
                const processedError =
                    this._errorHandlingService.processError(error);
                this.snackBar.open(processedError.message, 'Close', {
                    duration: 4000,
                    horizontalPosition: 'center',
                    verticalPosition: 'top',
                });
            },
        });
    }

    private createNewExam(projectId: string): void {
        this.examService
            .createExam({
                projectId: projectId,
                usagerId: this.currentUsagerId,
            })
            .subscribe({
                next: (exam) => {
                    this.clearLocalStorage();
                    localStorage.setItem(
                        'currentExam',
                        JSON.stringify(exam._id)
                    );
                    this.router.navigate([
                        'project/details/assessment/quiz',
                        exam._id,
                    ]);
                },
                error: (error) => {
                    const processedError =
                        this._errorHandlingService.processError(error);
                    this.snackBar.open(processedError.message, 'Close', {
                        duration: 4000,
                        horizontalPosition: 'center',
                        verticalPosition: 'top',
                    });
                },
            });
    }

    /**
     * Continue project assessment
     * @param exam The assessment to continue
     */
    continueAssessment(exam: string) {
        localStorage.setItem('currentExam', JSON.stringify(exam));

        this.router.navigate(['project/details/assessment/quiz', exam]);
    }

    // ********************************************** FILTER AND PAGINATION ********************************************************************************
    /**
     * Apply search and filter criteria to the projects list
     */
    applyFilters(): void {
        let filtered = [...this.projects];

        // Apply search filter
        if (this.searchTerm.trim()) {
            const searchLower = this.searchTerm.toLowerCase().trim();
            filtered = filtered.filter(
                (project) =>
                    project.title.toLowerCase().includes(searchLower) ||
                    project.description.toLowerCase().includes(searchLower) ||
                    project.category.toLowerCase().includes(searchLower)
            );
        }

        // Apply status filter
        if (this.selectedStatus !== 'all') {
            filtered = filtered.filter(
                (project) => project.status === this.selectedStatus
            );
        }

        // Apply date filter
        if (this.selectedDateFilter !== 'all') {
            filtered = this.filterByDate(filtered, this.selectedDateFilter);
        }

        this.filteredProjects = filtered;
        // Fix isEmpty logic - it should be true when we have no projects at all (not filtered out)
        this.isEmpty = this.projects.length === 0;

        // Apply pagination
        this.updatePagination();
    }

    /**
     * Filter projects by date range
     * @param projects Array of projects to filter
     * @param dateFilter Date filter criteria
     * @returns Filtered array of projects
     */
    private filterByDate(projects: Project[], dateFilter: string): Project[] {
        const now = new Date();
        const today = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
        );

        return projects.filter((project) => {
            const projectDate = new Date(project.date);

            switch (dateFilter) {
                case 'today':
                    const projectToday = new Date(
                        projectDate.getFullYear(),
                        projectDate.getMonth(),
                        projectDate.getDate()
                    );
                    return projectToday.getTime() === today.getTime();

                case 'week':
                    const weekStart = new Date(today);
                    weekStart.setDate(today.getDate() - today.getDay());
                    return projectDate >= weekStart && projectDate <= now;

                case 'month':
                    const monthStart = new Date(
                        now.getFullYear(),
                        now.getMonth(),
                        1
                    );
                    return projectDate >= monthStart && projectDate <= now;

                case 'year':
                    const yearStart = new Date(now.getFullYear(), 0, 1);
                    return projectDate >= yearStart && projectDate <= now;

                default:
                    return true;
            }
        });
    }

    /**
     * Handle search input changes
     */
    onSearchChange(): void {
        this.currentPage = 1; // Reset to first page
        this.applyFilters();
        this.applyFilter = true;
    }

    /**
     * Handle status filter changes
     */
    onStatusFilterChange(): void {
        this.currentPage = 1; // Reset to first page
        this.applyFilters();
        this.applyFilter = true;
    }

    /**
     * Handle date filter changes
     */
    onDateFilterChange(): void {
        this.currentPage = 1; // Reset to first page
        this.applyFilters();
        this.applyFilter = true;
    }

    /**
     * Clear all filters and search
     */
    clearFilters(): void {
        this.searchTerm = '';
        this.selectedStatus = 'all';
        this.selectedDateFilter = 'all';
        this.currentPage = 1; // Reset to first page
        this.applyFilter = false;
        this.applyFilters();
    }

    /**
     * Get the count of active filters
     * @returns Number of active filters
     */
    getActiveFiltersCount(): number {
        let count = 0;
        if (this.searchTerm.trim()) count++;
        if (this.selectedStatus !== 'all') count++;
        if (this.selectedDateFilter !== 'all') count++;
        return count;
    }

    /**
     * Update pagination based on filtered results
     */
    private updatePagination(): void {
        this.totalPages = Math.ceil(
            this.filteredProjects.length / this.itemsPerPage
        );

        // Reset to first page if current page is beyond total pages
        if (this.currentPage > this.totalPages && this.totalPages > 0) {
            this.currentPage = 1;
        }

        this.updatePaginatedProjects();
    }

    /**
     * Update the projects shown on current page
     */
    private updatePaginatedProjects(): void {
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        this.paginatedProjects = this.filteredProjects.slice(
            startIndex,
            endIndex
        );
    }

    /**
     * Navigate to a specific page
     * @param page Page number to navigate to
     */
    goToPage(page: number): void {
        if (page >= 1 && page <= this.totalPages) {
            this.currentPage = page;
            this.updatePaginatedProjects();
        }
    }

    /**
     * Navigate to previous page
     */
    previousPage(): void {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.updatePaginatedProjects();
        }
    }

    /**
     * Navigate to next page
     */
    nextPage(): void {
        if (this.currentPage < this.totalPages) {
            this.currentPage++;
            this.updatePaginatedProjects();
        }
    }

    /**
     * Get array of page numbers for pagination display
     * @returns Array of page numbers
     */
    getPageNumbers(): number[] {
        const pages: number[] = [];
        const maxVisiblePages = 5;
        let startPage = Math.max(
            1,
            this.currentPage - Math.floor(maxVisiblePages / 2)
        );
        let endPage = Math.min(
            this.totalPages,
            startPage + maxVisiblePages - 1
        );

        // Adjust start page if we're near the end
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return pages;
    }

    getMinDisplayedItems(): number {
        return Math.min(
            this.currentPage * this.itemsPerPage,
            this.filteredProjects?.length || 0
        );
    }

    /**
     * Handle empty state button click - opens the project creation modal
     */
    onEmptyStateButtonClick(): void {
        this.openProjetModal();
    }
}
