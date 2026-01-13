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
import { AuthService } from 'app/core/auth/auth.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProjectTeamListComponent } from 'app/modules/shared/project-team-list/project-team-list.component';
import { MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatTabsModule,
    RouterModule,
    MatTooltipModule,
    ProjectTeamListComponent,
    MatSnackBarModule,
  ],
  templateUrl: './project-details.component.html',
  styleUrls: ['./project-details.component.scss'],
})
export class ProjectDetailsComponent implements OnInit, OnDestroy {
  private projectId: string = '';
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

  // getter usagerId
  get currentUsagerId(): string {
    return this.authService.usagerId;
  }

  // getter usagerId
  get curentUserOrganisationId(): string {
    return this.authService.userOrganisationId;
  }

  // store program id
  currentProgramId: string | null = null;

  // Store assessment context from localStorage
  private assessmentContext: { programId?: string; projectId?: string; context?: string } | null =
    null;

  // Cache for related programs to avoid multiple API calls
  private relatedPrograms: any[] | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjetsService,
    private authService: AuthService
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
    this.loadProjectAssessment();
    // Clear any previous project data
    this.projectService.clearProjectDetails();

    // Check for assessment context from localStorage
    const storedContext = localStorage.getItem('assessmentContext');
    if (storedContext) {
      this.assessmentContext = JSON.parse(storedContext);
    }

    // Get project ID from route params
    const routeSub = this.route.params.subscribe((params) => {
      this.projectId = params['id'];
      if (this.projectId) {
        // Load initial tab data (General Information)
        this.loadTabData(0);
        // load header data
        this.loadHeaderData();
        // Preload related programs for context detection
        this.loadRelatedProgramsForContext();
      }
    });

    this.subscriptions.push(routeSub);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.projectService.clearProjectDetails();
  }

  /**
   *  Load essential data for header display
   */
  private loadHeaderData(): void {
    // for titles
    this.loadProjectDetails();

    // for status
    this.loadProjectAssessment();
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
      case 3: // Team
        this.loadProjectTeam();
        break;
      default:
        break;
    }
  }

  /**
   * Load project details data (for Tab 1)
   */
  loadProjectDetails(): void {
    const detailsSub = this.projectService.getProjectById(this.projectId).subscribe({
      error: (error) => {},
    });

    this.subscriptions.push(detailsSub);
  }

  /**
   * Load project assessment data (for Tab 2)
   */
  loadProjectAssessment(): void {
    const assessmentSub = this.projectService.getProjectAssessment(this.projectId).subscribe({
      next: (data) => {
        // Process chart data
        this.processChartData(data);
      },
      error: (error) => {},
    });

    this.subscriptions.push(assessmentSub);
  }

  /**
   * Load project programs data (for Tab 3)
   */
  loadProjectPrograms(): void {
    const programsSub = this.projectService
      .getProjectPrograms(this.curentUserOrganisationId, this.projectId)
      .subscribe({
        next: (programs) => {
          // Cache programs for context detection
          this.relatedPrograms = programs;
        },
        error: (error) => {},
      });

    this.subscriptions.push(programsSub);
  }

  /**
   * Load related programs silently in background for context detection
   * This ensures we have program context available when starting/continuing assessments
   */
  private loadRelatedProgramsForContext(): void {
    if (this.relatedPrograms) {
      return; // Already loaded
    }

    const programsSub = this.projectService
      .getProjectPrograms(this.curentUserOrganisationId, this.projectId)
      .subscribe({
        next: (programs) => {
          this.relatedPrograms = programs;
        },
        error: (error) => {
          // Silent fail - assessment will work in standalone mode
          console.warn('Failed to load related programs for context detection:', error);
        },
      });

    this.subscriptions.push(programsSub);
  }

  /**
   * Load project team data (for Tab 4)
   */
  loadProjectTeam(): void {
    this.projectService.getProjectTeam(this.projectId).subscribe();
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
  }

  renewIndex(): void {
    // Implement index renewal logic
  }
  /**
   * Start project assessment with automatic program context detection
   * @param examId - The exam ID to start
   */
  startAssessment(examId: string): void {
    // If related programs are already loaded, proceed immediately
    if (this.relatedPrograms !== null) {
      this.proceedWithAssessmentStart(examId);
    } else {
      // Load programs first, then start assessment
      this.projectService
        .getProjectPrograms(this.curentUserOrganisationId, this.projectId)
        .subscribe({
          next: (programs) => {
            this.relatedPrograms = programs;
            this.proceedWithAssessmentStart(examId);
          },
          error: (error) => {
            // Even if program loading fails, allow assessment to continue in standalone mode
            console.warn('Failed to load related programs, continuing in standalone mode:', error);
            this.proceedWithAssessmentStart(examId);
          },
        });
    }
  }

  /**
   * Proceed with assessment start after ensuring related programs are loaded
   * @param examId - The exam ID to start
   */
  private proceedWithAssessmentStart(examId: string): void {
    // Determine program context from multiple sources:
    // 1. From localStorage (coming from application detail flow)
    // 2. From related programs (automatic detection)
    let programId: string | null = null;
    let isProgramContext = false;

    // Check if context exists from localStorage (application detail flow)
    if (
      this.assessmentContext?.context === 'program' &&
      this.assessmentContext?.projectId === this.projectId
    ) {
      isProgramContext = true;
      programId = this.assessmentContext.programId;
    }
    // Otherwise, check if project has related programs
    else if (this.relatedPrograms && this.relatedPrograms.length > 0) {
      // Automatically apply program context if project belongs to a program
      isProgramContext = true;
      // Take the first program (currently only one program per project)
      programId = this.relatedPrograms[0].program._id;
      console.log('Auto-detected program context in project details:', programId);
    }

    // Store exam with project ID for context
    const examData = {
      _id: examId,
      projectId: this.projectId,
    };
    localStorage.setItem('currentExam', JSON.stringify(examData));

    // Navigate with context if in program flow
    if (isProgramContext && programId) {
      this.router.navigate(['project/details/assessment/quiz', examId], {
        queryParams: {
          context: 'program',
          programId: programId,
          projectId: this.projectId,
        },
      });
      // Clear the context after use
      localStorage.removeItem('assessmentContext');
    } else {
      this.router.navigate(['project/details/assessment/quiz', examId]);
    }
  }

  /**
   * Continue project assessment with automatic program context detection
   * @param examId - The exam ID to continue
   */
  continueAssessment(examId: string): void {
    // If related programs are already loaded, proceed immediately
    if (this.relatedPrograms !== null) {
      this.proceedWithAssessmentContinuation(examId);
    } else {
      // Load programs first, then continue assessment
      this.projectService
        .getProjectPrograms(this.curentUserOrganisationId, this.projectId)
        .subscribe({
          next: (programs) => {
            this.relatedPrograms = programs;
            this.proceedWithAssessmentContinuation(examId);
          },
          error: (error) => {
            // Even if program loading fails, allow assessment to continue in standalone mode
            console.warn('Failed to load related programs, continuing in standalone mode:', error);
            this.proceedWithAssessmentContinuation(examId);
          },
        });
    }
  }

  /**
   * Proceed with assessment continuation after ensuring related programs are loaded
   * @param examId - The exam ID to continue
   */
  private proceedWithAssessmentContinuation(examId: string): void {
    // Determine program context from multiple sources:
    // 1. From localStorage (coming from application detail flow)
    // 2. From related programs (automatic detection)
    let programId: string | null = null;
    let isProgramContext = false;

    // Check if context exists from localStorage (application detail flow)
    if (this.assessmentContext?.context === 'program') {
      isProgramContext = true;
      programId = this.assessmentContext.programId;
    }
    // Otherwise, check if project has related programs
    else if (this.relatedPrograms && this.relatedPrograms.length > 0) {
      // Automatically apply program context if project belongs to a program
      isProgramContext = true;
      // Take the first program (currently only one program per project)
      programId = this.relatedPrograms[0].program._id;
      console.log('Auto-detected program context for continuation in project details:', programId);
    }

    // Store exam with project ID
    const examData = {
      _id: examId,
      projectId: this.projectId,
    };
    localStorage.setItem('currentExam', JSON.stringify(examData));

    if (isProgramContext && programId && this.projectId) {
      this.router.navigate(['project/details/assessment/quiz', examId], {
        queryParams: {
          context: 'program',
          programId: programId,
          projectId: this.projectId,
        },
      });
      // Clear the context after use
      localStorage.removeItem('assessmentContext');
    } else {
      this.router.navigate(['project/details/assessment/quiz', examId]);
    }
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
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in progress':
        return 'bg-orange-100 text-orange-400';
      default:
        return 'bg-gray-100 text-gray-500';
    }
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

  // *************** CHART utils ***********************************************

  /**
   * Prepares points for drawing chart curves
   * Returns coordinates for each line (min, max, avg, user)
   */
  prepareChartPoints(): {
    min: string;
    max: string;
    avg: string;
    user: string;
  } {
    if (!this.chartData || this.chartData.length === 0) {
      return { min: '', max: '', avg: '', user: '' };
    }

    const maxValue = 3000; // Maximum value for the scale
    const chartWidth = 100; // Width in percentage
    const segmentWidth = chartWidth / (this.chartData.length - 1);

    // Generate points for each curve
    let minPoints = '';
    let maxPoints = '';
    let avgPoints = '';
    let userPoints = '';

    this.chartData.forEach((item: any, index: number) => {
      const x = index * segmentWidth;

      // Calculate Y points (inverted because SVG has origin at top)
      const minY = 100 - (item.min / maxValue) * 100;
      const maxY = 100 - (item.max / maxValue) * 100;
      const avgY = 100 - (item.avg / maxValue) * 100;
      const userY = 100 - (item.user / maxValue) * 100;

      // Add points to lines with curve tension
      minPoints += `${x},${minY} `;
      maxPoints += `${x},${maxY} `;
      avgPoints += `${x},${avgY} `;
      userPoints += `${x},${userY} `;
    });

    return {
      min: minPoints,
      max: maxPoints,
      avg: avgPoints,
      user: userPoints,
    };
  }

  /**
   * Generates Y axis tick values for display
   */
  generateYAxisTicks(): number[] {
    // Create 5 markers between 0 and maximum value
    return [0, 750, 1500, 2250, 3000];
  }

  /**
   * Create a smooth curve path using cubic bezier curves
   * @param dataType The type of data to create a path for ('min', 'max', 'avg', or 'user')
   * @returns SVG path string using bezier curves
   */
  getSmoothedPath(dataType: 'min' | 'max' | 'avg' | 'user'): string {
    if (!this.chartData || this.chartData.length === 0) {
      return '';
    }

    const maxValue = 3000; // Maximum value for the scale
    const chartWidth = 100; // Width in percentage
    const segmentWidth = chartWidth / (this.chartData.length - 1);

    // Calculate point coordinates
    const points = this.chartData.map((item, index) => {
      const x = index * segmentWidth;
      // Calculate Y point (inverted because SVG has origin at top)
      const y = 100 - (item[dataType] / maxValue) * 100;
      return { x, y };
    });

    // If we have only one point, just return a circle
    if (points.length === 1) {
      const p = points[0];
      return `M${p.x},${p.y} a0.1,0.1 0 1,0 0.1,0 a0.1,0.1 0 1,0 -0.1,0`;
    }

    // Start path with the first point
    let path = `M${points[0].x},${points[0].y}`;

    // Add smooth curves between points
    for (let i = 0; i < points.length - 1; i++) {
      const current = points[i];
      const next = points[i + 1];

      // Control point calculation for smooth curves
      // Control points are set at 1/3 of the distance between points
      const xDiff = next.x - current.x;

      // First control point (after current point)
      const cp1x = current.x + xDiff / 3;
      const cp1y = current.y;

      // Second control point (before next point)
      const cp2x = next.x - xDiff / 3;
      const cp2y = next.y;

      // Add cubic bezier curve command
      path += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${next.x},${next.y}`;
    }

    return path;
  }

  /**
   * Get data points for displaying markers on the user line
   * @returns Array of x,y coordinates for user data points
   */
  getDataPoints(): Array<{ x: number; y: number }> {
    if (!this.chartData || this.chartData.length === 0) {
      return [];
    }

    const maxValue = 3000; // Maximum value for the scale
    const chartWidth = 100; // Width in percentage
    const segmentWidth = chartWidth / (this.chartData.length - 1);

    return this.chartData.map((item, index) => {
      const x = index * segmentWidth;
      // Calculate Y point (inverted because SVG has origin at top)
      const y = 100 - (item.user / maxValue) * 100;
      return { x, y };
    });
  }

  /**
   * Get filtered months for display based on screen size
   * For very small screens, show every 2nd month
   */
  getFilteredMonths(): any[] {
    if (!this.chartData || this.chartData.length === 0) {
      return [];
    }

    // Check if screen is very small using window.innerWidth
    const isVerySmallScreen = window.innerWidth < 400;

    if (isVerySmallScreen) {
      // Show every 2nd month on very small screens
      return this.chartData.filter((_, index) => index % 2 === 0);
    }

    return this.chartData;
  }

  /**
   * Process assessment data and prepare chart data
   * Orders months chronologically and filters future months
   */
  processChartData(data: any): void {
    if (!data || !data.evolution || !data.evolution.monthly) {
      this.chartData = [];
      return;
    }

    // Month order mapping (January = 0, December = 11)
    const monthOrder: { [key: string]: number } = {
      Jan: 0,
      Feb: 1,
      Mar: 2,
      Apr: 3,
      May: 4,
      Jun: 5,
      Jul: 6,
      Aug: 7,
      Sep: 8,
      Oct: 9,
      Nov: 10,
      Dec: 11,
    };

    // Current month to filter future months
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth(); // 0-based (0 = January)
    const currentYear = currentDate.getFullYear();

    // Map, sort and filter months
    const chartData = data.evolution.monthly
      .map((item: any) => ({
        month: item.month,
        monthIndex: monthOrder[item.month] || 0,
        min: item.min,
        max: item.max,
        avg: item.avg,
        user: item.user,
        count: item.count,
        // If you have year info, include it for more accurate filtering
        year: item.year || currentYear,
      }))
      .sort((a: any, b: any) => {
        // Sort by year first if available, then by month
        if (a.year !== b.year) {
          return a.year - b.year;
        }
        return a.monthIndex - b.monthIndex;
      })
      .filter((item: any) => {
        // Only include months up to current month
        if (item.year < currentYear) return true;
        if (item.year > currentYear) return false;
        return item.monthIndex <= currentMonth;
      });

    this.chartData = chartData;
  }

  /**
   *  Get button configuration based on assessment status
   */
  getHeaderButtons(): {
    show: boolean;
    buttons: Array<{
      label: string;
      action: string;
      type: 'primary' | 'secondary';
    }>;
  } {
    let buttons: Array<{
      label: string;
      action: string;
      type: 'primary' | 'secondary';
    }> = [];

    // always show button "Modify project"
    buttons.push({
      label: 'Modify project',
      action: 'modify',
      type: 'secondary',
    });

    this.projectAssessment$.subscribe((assessment) => {
      if (assessment) {
        // If examStatus is undefined/null or if assessment doesn't have exam info, treat as 'todo'
        const status = assessment.examStatus || 'todo';

        switch (status) {
          case 'todo':
            buttons.push({
              label: 'Make an assessment',
              action: 'start',
              type: 'primary',
            });
            break;
          case 'in progress':
            buttons.push({
              label: 'Continue assessment',
              action: 'continue',
              type: 'primary',
            });
            break;
          case 'completed':
            buttons.push({
              label: 'Renew index',
              action: 'renew',
              type: 'primary',
            });
            break;
        }
      } else {
        // If no assessment data, default to 'Start assessment'
        buttons.push({
          label: 'Make an assessment',
          action: 'start',
          type: 'primary',
        });
      }
    });

    return { show: true, buttons };
  }

  /**
   *  Handle header button clicks
   */
  handleHeaderButtonClick(action: string, assessment?: any): void {
    switch (action) {
      case 'modify':
        this.modifyProject();
        break;
      case 'start':
        if (assessment?.index?.examId) {
          this.startAssessment(assessment.index.examId);
        }
        break;
      case 'continue':
        if (assessment?.index?.examId) {
          this.continueAssessment(assessment.index.examId);
        }
        break;
      case 'renew':
        this.renewIndex();
        break;
    }
  }
}
