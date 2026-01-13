import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { ProjetsService } from 'app/core/projects/project.service';
import { Subject, Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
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
import { MatTooltipModule } from '@angular/material/tooltip';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { EmptyStateComponent, EmptyStateButton } from 'app/modules/shared/empty-state';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import {
  PaginationComponent,
  PaginationData,
  PaginationEvent,
} from 'app/modules/shared/pagination';
import { ProfileCompletionGuardService } from 'app/core/guards/profile-completion-guard.service';
import { MatDialog } from '@angular/material/dialog';
import { ProfileCompletionRequiredModalComponent } from 'app/modules/shared/profile-completion-required-modal/profile-completion-required-modal.component';
import { ConfirmDeleteDialogComponent } from 'app/modules/shared/confirm-delete-dialog/confirm-delete-dialog.component';
import { CreateProjectComponent } from 'app/modules/project/create-project/create-project.component';
import { finalize, takeUntil } from 'rxjs/operators';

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
  _id: string;
  date: string; // Project creation date
  title: string; // Project name
  description: string; // Project description
  status: 'Completed' | 'In Progress' | 'completed' | 'in progress' | 'todo'; // Project status
  score: number | string; // Project score
  category: {
    name: string;
    description?: string;
  };
  hasPrograms?: boolean; // Flag indicating if project has associated programs
  relatedPrograms?: RelatedProgram[]; // List of programs associated with the project
  corporateProject: {
    _id: string; // Corporate project ID
    projectId: string[]; // Array of project IDs
    isOwner: boolean; // Ownership flag
  };
  exam?: {
    _id: string;
    parentExamId: string;
    corporateProjectId: string;
    createdAt: string;
    status: 'Completed' | 'In Progress' | 'completed' | 'in progress' | 'todo';
    completionRate: number;
    type: string;
    audited: boolean;
  } | null;
  individualExam?: {
    _id: string; // Individual exam ID
    status?: 'Completed' | 'In Progress' | 'completed' | 'in progress' | 'todo';
    completionRate?: number;
  } | null;
}

/**
 * Interface representing a program associated with a project
 */
interface RelatedProgram {
  program: {
    _id: string; // Program ID
    name: string; // Program name
  };
  programProject?: {
    initIndex?: number; // Initial index value
    firstAuditedIndex?: number | string; // First audit index value
    lastAuditedIndex?: number | string; // Last audit index value
  };
  initIndex?: number; // Initial index value (legacy field)
  firstAuditedIndex?: number | string; // First audit index value (legacy field)
  lastAuditedIndex?: number | string; // Last audit index value (legacy field)
  lastModificationDate?: string; // Date of last modification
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
    MatTooltipModule,
    EmptyStateComponent,
    PageErrorComponent,
    PaginationComponent,
  ],
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss'],
})
export class ProjectListComponent implements OnInit, OnDestroy {
  // feature-flags
  isProjectListEnabled = false;
  // Flag definition for the template
  isProjectCreationEnabled$ = this.featureFlagsService.isEnabled$(FEATURE_FLAGS.PROJECT_CREATION);
  isProjectDetailsEnabled$ = this.featureFlagsService.isEnabled$(FEATURE_FLAGS.PROJECT_DETAILS);
  isProjectListEnabled$ = this.featureFlagsService.isEnabled$(FEATURE_FLAGS.PROJECT_LIST);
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

  get currentUserOrganisationId(): string {
    return this.authService.userOrganisationId;
  }

  // Component state
  expandedProject: Project | null = null; // Currently expanded project
  projects: Project[] = []; // List of all projects
  filteredProjects: Project[] = []; // Filtered list of projects
  loading: boolean = false; // Loading state indicator
  error: string | null = null; // Error message if any
  private loadingPrograms: { [key: string]: boolean } = {}; // Loading state for each project's programs
  private programErrors: { [key: string]: string } = {}; // Error state for each project's programs
  deletingProjectId: string | null = null;
  editingProjectId: string | null = null;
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

  // Pagination properties
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalPages: number = 0;
  paginatedProjects: Project[] = [];

  // Pagination component data
  paginationData: PaginationData = {
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    itemsPerPage: 5,
    showInfo: true,
    maxVisiblePages: 5,
    itemsPerPageOptions: [5, 10, 20, 50],
  };

  // Empty state configuration
  emptyStateConfig = {
    title: 'Create our first project',
    description:
      'Start by creating your first project to document your innovative ideas. Once created, you can evaluate it across key impact areas to build credibility, earn validation certificates, and strengthen your position for funding opportunities with confidence.',
    illustration: 'assets/images/illustration/empty-state-illustration 1.svg',
    illustrationAlt: 'Project creation illustration',
    button: {
      text: 'Create our first project',
      icon: 'add',
      cssClass: 'bg-green-600 hover:bg-green-700',
      enabled: true,
    } as EmptyStateButton,
  };

  private _unsubscribeAll: Subject<void> = new Subject<void>();

  constructor(
    private projetService: ProjetsService,
    private router: Router,
    private featureFlagsService: FeatureFlagsService,
    private authService: AuthService,
    private examService: ExamService,
    private snackBar: MatSnackBar,
    private readonly _errorHandlingService: ErrorHandlingService,
    private profileGuardService: ProfileCompletionGuardService,
    private dialog: MatDialog,
    private route: ActivatedRoute
  ) {
    // Initialize applyFilter to false by default
    this.applyFilter = false;
  }
  // Program context for assessment
  private assessmentContext: { programId?: string; projectId?: string; context?: string } | null =
    null;
  highlightedProjectId: string | null = null;

  /**
   * Initialize the component by loading projects
   */
  ngOnInit(): void {
    // Verify if the flag of the functionality is active
    this.isProjectListEnabled = this.featureFlagsService.isEnabled('PROJECT_LIST');

    // Check for assessment context from localStorage
    const storedContext = localStorage.getItem('assessmentContext');
    if (storedContext) {
      this.assessmentContext = JSON.parse(storedContext);
    }

    // Check for project to highlight from query params
    this.route.queryParams.pipe(takeUntil(this._unsubscribeAll)).subscribe((params) => {
      if (params['highlightProject']) {
        this.highlightedProjectId = params['highlightProject'];
        // Auto-scroll to highlighted project after data loads
        setTimeout(() => this.scrollToProject(this.highlightedProjectId), 500);
      }
    });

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
    this.error = null;
    this.applyFilter = false;

    // Unsubscribe from previous subscriptions
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.subscriptions = [];

    // Load project data
    this.projetService.getUserProjects(this.currentUserOrganisationId);

    // Subscribe to state changes
    const projectSub = this.projetService.projects$.subscribe(
      (projects) => {
        if (!this.error) {
          // Format dates for each project
          this.projects = projects.map((project) => ({
            ...project,
            date: this.formatDate(project.date),
          }));
          this.applyFilters();
          this.dataVersion = this.projetService.getCurrentDataVersion();

          this.isEmpty = this.projects.length === 0;
        }
      },
      (error) => {
        // Use service to manage error
        this.error = this._errorHandlingService.processError(error).message;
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
      if (error) {
        this.isEmpty = false;
        this.projects = [];
        this.filteredProjects = [];
      }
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
        .getProjectPrograms(this.currentUserOrganisationId, project._id)
        .subscribe({
          next: (programs) => {
            project.relatedPrograms = programs;
            this.loadingPrograms[project._id] = false;
            this.programErrors[project._id] = ''; // Clear any previous error
          },
          error: (error) => {
            this.loadingPrograms[project._id] = false;
            this.programErrors[project._id] = error.message || 'Failed to load programs';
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

  hasProgramError(projectId: string): boolean {
    return !!this.programErrors[projectId];
  }

  getProgramError(projectId: string): string {
    return this.programErrors[projectId] || '';
  }

  /**
   * Retry loading programs for a project
   * @param project The project to retry loading programs for
   */
  retryLoadPrograms(project: Project): void {
    // Clear previous error and data
    this.programErrors[project._id] = '';
    project.relatedPrograms = undefined;

    // Reload programs
    this.loadingPrograms[project._id] = true;
    const programSub = this.projetService
      .getProjectPrograms(this.currentUserOrganisationId, project._id)
      .subscribe({
        next: (programs) => {
          project.relatedPrograms = programs;
          this.loadingPrograms[project._id] = false;
          this.programErrors[project._id] = ''; // Clear any previous error
        },
        error: (error) => {
          this.loadingPrograms[project._id] = false;
          this.programErrors[project._id] = error.message || 'Failed to load programs';
        },
      });

    this.subscriptions.push(programSub);
  }

  /**
   * Get CSS classes for project status
   * @param status The project status (completed, in progress, todo)
   * @returns CSS classes for styling
   */
  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-800'; // Green for completion
      case 'in progress':
        return 'bg-blue-100 text-blue-800'; // Blue for active work
      case 'to do':
        return 'bg-gray-100 text-gray-800'; // to do because we have getActualAssessmentStatus
      default:
        // Default class for any unrecognized status
        'bg-orange-100 text-orange-800';
    }
  }

  /**
   * Get CSS classes for project category
   * @param category The project category
   * @returns CSS classes for styling
   */
  getIndexCategoryClass(category: string): string {
    return category === 'ULTIMATE' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800';
  }

  /**
   * Open the modal for creating a new project
   * FEATURE FLAG ADDED-------------------
   */
  openProjetModal(): void {
    // Check if profile is complete for PME users with fresh data
    this.profileGuardService.isPMEProfileCompleteAsync().subscribe((isComplete) => {
      if (!isComplete) {
        this.showProfileCompletionRequiredModal('create_project');
        return;
      }

      // Profile is complete, proceed with project creation
      this.proceedWithProjectCreation();
    });
  }

  /**
   * Proceed with project creation after profile check
   */
  private proceedWithProjectCreation(): void {
    // only open if the flag of this functionality is active
    if (this.featureFlagsService.isEnabled(FEATURE_FLAGS.PROJECT_CREATION)) {
      const modalSub = this.projetService.openProjetCreationModal().subscribe((result) => {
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
    if (!dateString) return '--';

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '--';

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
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
   * Check if the project assessment is actually completed
   * This handles cases where the backend doesn't update the project status correctly
   */
  isAssessmentCompleted(project: Project): boolean {
    // If project status is 'Completed', it's definitely completed
    if (project.status === 'completed') {
      return true;
    }

    // If project has an exam, check the exam's completion status
    if (project.exam) {
      // Check if exam completion rate is 100% or exam status indicates completion
      if (project.exam.completionRate >= 100 || project.exam.status === 'completed') {
        return true;
      }
    }

    // If project has a score and category, it's likely completed
    if (project.score && project.category) {
      // Convert score to number if it's a string, then check if it's greater than 0
      const scoreValue =
        typeof project.score === 'string' ? parseFloat(project.score) : project.score;
      if (scoreValue > 0) {
        return true;
      }
    }

    return false;
  }

  /**
   * Get the actual status of the project assessment
   * This handles cases where the backend doesn't update the project status correctly
   * When individualExam is null, status is considered as 'todo'
   */
  getActualAssessmentStatus(project: Project): string {
    // If individualExam is null, the assessment hasn't been started yet
    if (!project.individualExam) {
      return 'To do';
    }

    if (project.individualExam.status === 'completed') {
      return 'Completed';
    }
    // Format status for display
    if (project.individualExam.status === 'todo') {
      return 'To do';
    }
    if (project.individualExam.status === 'in progress') {
      return 'In progress';
    }
    //result
    return project.individualExam.status || 'To do';
  }

  /**
   * Scroll to and highlight a specific project
   */
  private scrollToProject(projectId: string): void {
    // Find the project in filtered list
    const project = this.filteredProjects.find((p) => p._id === projectId);
    if (project) {
      // Apply search filter to show only this project (optional)
      this.searchTerm = project.title;
      this.onSearchChange();
    }
  }

  /**
   * Start project assessment with context awareness
   * Checks if an individual exam exists for the project
   * If exists, navigate to the exam with appropriate context
   * If not, create a new individual exam first
   * @param project The project object containing exam information
   */
  startAssessment(project: Project) {
    // First, ensure we have the related programs loaded
    // This is crucial to determine if we should apply program context
    if (!project.relatedPrograms) {
      // Load programs first, then start assessment
      this.loadingPrograms[project._id] = true;
      const programSub = this.projetService
        .getProjectPrograms(this.currentUserOrganisationId, project._id)
        .subscribe({
          next: (programs) => {
            project.relatedPrograms = programs;
            this.loadingPrograms[project._id] = false;
            // Now proceed with assessment after programs are loaded
            this.proceedWithAssessmentStart(project);
          },
          error: (error) => {
            this.loadingPrograms[project._id] = false;
            // Even if program loading fails, allow assessment to continue in standalone mode
            console.warn('Failed to load related programs, continuing in standalone mode:', error);
            this.proceedWithAssessmentStart(project);
          },
        });
      this.subscriptions.push(programSub);
    } else {
      // Programs already loaded, proceed directly
      this.proceedWithAssessmentStart(project);
    }
  }

  /**
   * Proceed with assessment start after ensuring related programs are loaded
   * @param project The project object
   */
  private proceedWithAssessmentStart(project: Project): void {
    // Determine program context from multiple sources:
    // 1. From localStorage (coming from program detail flow)
    // 2. From related programs (automatic detection)
    let programId: string | null = null;
    let isProgramContext = false;

    // Check if context exists from localStorage (program detail flow)
    if (
      this.assessmentContext?.context === 'program' &&
      this.assessmentContext?.projectId === project._id
    ) {
      isProgramContext = true;
      programId = this.assessmentContext.programId;
    }
    // Otherwise, check if project has related programs
    else if (project.relatedPrograms && project.relatedPrograms.length > 0) {
      // Automatically apply program context if project belongs to a program
      isProgramContext = true;
      // Take the first program (currently only one program per project)
      programId = project.relatedPrograms[0].program._id;
      console.log('Auto-detected program context:', programId);
    }

    // Check if project has an individualExam already
    if (project.individualExam && project.individualExam._id) {
      // Individual exam exists, use it directly
      this.clearLocalStorage();

      // Store exam with project ID for context
      const examData = {
        _id: project.individualExam._id,
        projectId: project._id, // IMPORTANT: Store project ID
      };
      localStorage.setItem('currentExam', JSON.stringify(examData));

      // Navigate with context if in program flow
      if (isProgramContext && programId) {
        this.router.navigate(['project/details/assessment/quiz', project.individualExam._id], {
          queryParams: {
            context: 'program',
            programId: programId,
            projectId: project._id, // Pass project ID in query params
          },
        });
        // Clear the context after use
        localStorage.removeItem('assessmentContext');
      } else {
        this.router.navigate(['project/details/assessment/quiz', project.individualExam._id]);
      }
    } else {
      // No individual exam exists, create one
      if (!project.exam || !project.exam._id) {
        // If no parent exam exists, show error
        this.snackBar.open('Cannot start assessment: Missing exam configuration', 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
        return;
      }

      // Create individual exam with context
      this.createIndividualExam(
        project.corporateProject._id,
        project.exam._id,
        programId,
        project._id // Pass project ID
      );
    }
  }

  /**
   * Create individual exam with optional program context
   */
  private createIndividualExam(
    corporateProjectId: string,
    parentExamId: string,
    programId?: string | null,
    projectId?: string
  ): void {
    this.examService
      .createIndividualExam({
        corporateProjectId: corporateProjectId,
        parentExamId: parentExamId,
      })
      .subscribe({
        next: (examResponse: any) => {
          this.clearLocalStorage();

          // Store exam with project ID for context
          const examData = {
            _id: examResponse.exam._id,
            projectId: projectId, // IMPORTANT: Store project ID
          };
          localStorage.setItem('currentExam', JSON.stringify(examData));

          // Navigate with context if programId is provided
          if (programId && projectId) {
            this.router.navigate(['project/details/assessment/quiz', examResponse.exam._id], {
              queryParams: {
                context: 'program',
                programId: programId,
                projectId: projectId, // Pass project ID in query params
              },
            });
            // Clear the context after use
            localStorage.removeItem('assessmentContext');
          } else {
            this.router.navigate(['project/details/assessment/quiz', examResponse.exam._id]);
          }
        },
        error: (error) => {
          const processedError = this._errorHandlingService.processError(error);
          this.snackBar.open(processedError.message, 'Close', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
        },
      });
  }

  /**
   * Continue project assessment with context awareness
   * Ensures program context is detected even if coming from project list
   */
  continueAssessment(examId: string) {
    // Find the project for this exam to get projectId
    const project = this.projects.find((p) => p.individualExam?._id === examId);

    if (!project) {
      console.error('Project not found for exam:', examId);
      this.router.navigate(['project/details/assessment/quiz', examId]);
      return;
    }

    // First, ensure we have the related programs loaded
    if (!project.relatedPrograms) {
      // Load programs first, then continue assessment
      this.loadingPrograms[project._id] = true;
      const programSub = this.projetService
        .getProjectPrograms(this.currentUserOrganisationId, project._id)
        .subscribe({
          next: (programs) => {
            project.relatedPrograms = programs;
            this.loadingPrograms[project._id] = false;
            // Now proceed with assessment continuation after programs are loaded
            this.proceedWithAssessmentContinuation(project, examId);
          },
          error: (error) => {
            this.loadingPrograms[project._id] = false;
            // Even if program loading fails, allow assessment to continue in standalone mode
            console.warn('Failed to load related programs, continuing in standalone mode:', error);
            this.proceedWithAssessmentContinuation(project, examId);
          },
        });
      this.subscriptions.push(programSub);
    } else {
      // Programs already loaded, proceed directly
      this.proceedWithAssessmentContinuation(project, examId);
    }
  }

  /**
   * Proceed with assessment continuation after ensuring related programs are loaded
   * @param project The project object
   * @param examId The exam ID to continue
   */
  private proceedWithAssessmentContinuation(project: Project, examId: string): void {
    // Store exam with project ID
    const examData = {
      _id: examId,
      projectId: project._id,
    };
    localStorage.setItem('currentExam', JSON.stringify(examData));

    // Determine program context from multiple sources:
    // 1. From localStorage (coming from program detail flow)
    // 2. From related programs (automatic detection)
    let programId: string | null = null;
    let isProgramContext = false;

    // Check if context exists from localStorage (program detail flow)
    if (this.assessmentContext?.context === 'program') {
      isProgramContext = true;
      programId = this.assessmentContext.programId;
    }
    // Otherwise, check if project has related programs
    else if (project.relatedPrograms && project.relatedPrograms.length > 0) {
      // Automatically apply program context if project belongs to a program
      isProgramContext = true;
      // Take the first program (currently only one program per project)
      programId = project.relatedPrograms[0].program._id;
      console.log('Auto-detected program context for continuation:', programId);
    }

    if (isProgramContext && programId && project._id) {
      this.router.navigate(['project/details/assessment/quiz', examId], {
        queryParams: {
          context: 'program',
          programId: programId,
          projectId: project._id, // Pass project ID in query params
        },
      });
      // Clear the context after use
      localStorage.removeItem('assessmentContext');
    } else {
      this.router.navigate(['project/details/assessment/quiz', examId]);
    }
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
          project.category?.name?.toLowerCase().includes(searchLower)
      );
    }

    // Apply status filter
    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter((project) => {
        // If individualExam is null, treat it as 'todo'
        const status = project.individualExam?.status || 'todo';
        return status === this.selectedStatus;
      });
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
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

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
          const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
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
    const totalItems = this.filteredProjects.length;

    // Build items-per-page options starting with 5, then tens up to next multiple of 10
    const dynamicOptions: number[] = [];
    if (!dynamicOptions.includes(5)) dynamicOptions.push(5);
    const maxOption = totalItems > 0 ? Math.ceil(totalItems / 10) * 10 : 10;
    for (let n = 10; n <= maxOption; n += 10) {
      dynamicOptions.push(n);
    }
    this.paginationData.itemsPerPageOptions = dynamicOptions;

    // Cap itemsPerPage to the max offered option
    const maxOffered = Math.max(...dynamicOptions);
    if (this.itemsPerPage > maxOffered) {
      this.itemsPerPage = maxOffered;
    }

    // Recalculate total pages
    this.totalPages = Math.ceil(totalItems / this.itemsPerPage);

    // Reset to first page if current page is beyond total pages
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = 1;
    }

    // Update pagination data
    this.paginationData.currentPage = this.currentPage;
    this.paginationData.totalPages = this.totalPages;
    this.paginationData.totalItems = totalItems;
    this.paginationData.itemsPerPage = this.itemsPerPage;

    this.updatePaginatedProjects();
  }

  /**
   * Update the projects shown on current page
   */
  private updatePaginatedProjects(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedProjects = this.filteredProjects.slice(startIndex, endIndex);
  }

  getMinDisplayedItems(): number {
    return Math.min(this.currentPage * this.itemsPerPage, this.filteredProjects?.length || 0);
  }

  /**
   * Handle empty state button click - opens the project creation modal
   */
  onEmptyStateButtonClick(): void {
    this.openProjetModal();
  }

  /**
   * Show profile completion required modal
   */
  private showProfileCompletionRequiredModal(actionType: 'create_project' | 'apply_program'): void {
    const user = this.authService.user;
    if (!user) return;

    const dialogRef = this.dialog.open(ProfileCompletionRequiredModalComponent, {
      width: '600px',
      maxWidth: '95vw',
      disableClose: false,
      panelClass: 'profile-completion-required-dialog',
      data: {
        userRole: user.role || [],
        actionType: actionType,
      },
    });

    dialogRef.afterClosed().subscribe(() => {
      // Refresh profile completion status after modal closes
      this.profileGuardService.refreshProfileCompletion();
    });
  }

  // Pagination event handlers
  onPageChange(event: PaginationEvent): void {
    this.currentPage = event.page;
    this.paginationData.currentPage = event.page;
    this.updatePaginatedProjects();
  }

  onItemsPerPageChange(event: PaginationEvent): void {
    this.itemsPerPage = event.itemsPerPage!;
    this.currentPage = 1; // Reset to first page
    this.paginationData.itemsPerPage = event.itemsPerPage!;
    this.paginationData.currentPage = 1;
    this.updatePagination();
  }

  // *************** EDIT & DELETE PROJECTS ***************

  onEditProject(project: Project): void {
    if (!project?._id) {
      return;
    }

    this.editingProjectId = project._id;

    const editSub = this.projetService
      .getProjectById(project._id)
      .pipe(finalize(() => (this.editingProjectId = null)))
      .subscribe({
        next: (projectDetails) => {
          this.openProjectEditDialog(projectDetails);
        },
        error: (error) => {
          const processedError = this._errorHandlingService.processError(error);
          this.snackBar.open(processedError.message, 'Close', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
        },
      });

    this.subscriptions.push(editSub);
  }

  confirmDeleteProject(project: Project): void {
    if (!project?._id) {
      return;
    }

    const dialogRef = this.dialog.open(ConfirmDeleteDialogComponent, {
      width: '420px',
      data: {
        title: 'Delete project',
        message: `Are you sure you want to delete <strong>${project.title}</strong>? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
      },
    });

    const dialogSub = dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.deleteProject(project._id);
      }
    });

    this.subscriptions.push(dialogSub);
  }

  isProjectDeleting(projectId: string): boolean {
    return this.deletingProjectId === projectId;
  }

  isProjectEditing(projectId: string): boolean {
    return this.editingProjectId === projectId;
  }

  private deleteProject(projectId: string): void {
    this.deletingProjectId = projectId;

    const deleteSub = this.projetService
      .deleteProject(projectId)
      .pipe(finalize(() => (this.deletingProjectId = null)))
      .subscribe({
        next: () => {
          this.snackBar.open('Project deleted successfully', 'Close', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
          this.loadProjects();
        },
        error: (error) => {
          const processedError = this._errorHandlingService.processError(error);
          this.snackBar.open(processedError.message, 'Close', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
        },
      });

    this.subscriptions.push(deleteSub);
  }

  private openProjectEditDialog(projectData: any): void {
    const dialogRef = this.dialog.open(CreateProjectComponent, {
      width: '100%',
      maxWidth: '800px',
      disableClose: true,
      panelClass: 'projet-creation-dialog',
      data: {
        mode: 'edit',
        project: projectData,
      },
    });

    const dialogSub = dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadProjects();
      }
    });

    this.subscriptions.push(dialogSub);
  }
}
