import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  Group2DashboardService,
  Group2DashboardState,
} from 'app/core/dasboards/group2-dashboard/group2-dashboard.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { Observable, BehaviorSubject, combineLatest, Subject } from 'rxjs';
import { AuthService } from 'app/core/auth/auth.service';
import { User, ProfileCompletionData } from 'app/core/user/user.types';
import { UserService } from 'app/core/user/user.service';
import { StatCardComponent } from 'app/modules/shared/stat-card/stat-card.component';
import { TabService } from 'app/core/tab/tab.service';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EmptyDashboardStateComponent } from 'app/modules/shared/empty-dashboard-state/empty-dashboard-state.component';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-group2-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatTooltipModule,
    PageErrorComponent,
    StatCardComponent,
    MatSnackBarModule,
    EmptyDashboardStateComponent,
  ],
  templateUrl: './group2-dashboard.component.html',
})
export class Group2DashboardComponent implements OnInit, OnDestroy {
  public state$: Observable<Group2DashboardState>;
  private currentState: Group2DashboardState | null = null;
  public user: User | null = null;
  private destroy$ = new Subject<void>();

  // Profile completion properties
  public profileCompletion$ = new BehaviorSubject<ProfileCompletionData | null>(null);
  public profileCompletionLoading$ = new BehaviorSubject<boolean>(false);
  public profileCompletionError$ = new BehaviorSubject<string | null>(null);

  // Onboarding properties
  public isFirstTimeUser$ = new BehaviorSubject<boolean>(false);
  public shouldShowEmptyState$ = new BehaviorSubject<boolean>(false);
  public isCheckingEmptyState$ = new BehaviorSubject<boolean>(true);

  // Dynamic empty state content - using BehaviorSubject for change detection
  public emptyStateTitle$ = new BehaviorSubject<string>('');
  public emptyStateDescription$ = new BehaviorSubject<string>('');
  public emptyStatePrimaryButtonText$ = new BehaviorSubject<string>('');
  public isFirstLogin: boolean = false;

  // Force template re-render
  public emptyStateKey$ = new BehaviorSubject<number>(0);

  constructor(
    private _group2DashboardService: Group2DashboardService,
    private _authService: AuthService,
    private _userService: UserService,
    private _router: Router,
    private _tabService: TabService,
    private _snackBar: MatSnackBar,
    private _changeDetectorRef: ChangeDetectorRef
  ) {
    this.state$ = this._group2DashboardService.state$;
  }

  ngOnInit(): void {
    // Get the user information from AuthService
    this.user = this._authService.user;
    this.isFirstLogin = localStorage.getItem('firstLogin') === 'true';

    // Trigger the data load for the dashboard
    this._group2DashboardService.loadAllDashboardData();

    // Load profile completion data with a small delay to ensure user is loaded
    setTimeout(() => {
      this.loadProfileCompletion();
      this.checkEmptyState();
    }, 100);

    this.state$.pipe(takeUntil(this.destroy$)).subscribe((state) => {
      this.currentState = state;

      // If there's an error, stop the checking empty state
      if (state.error) {
        this.isCheckingEmptyState$.next(false);
      }
    });

    // Listen for profile completion changes to update empty state content
    this.profileCompletion$.pipe(takeUntil(this.destroy$)).subscribe((profileData) => {
      if (profileData) {
        this.updateEmptyStateContent();
      }
    });

    // Listen for window focus to update empty state content after reconnection
    window.addEventListener('focus', () => {
      this.user = this._authService.user;
      this.isFirstLogin = localStorage.getItem('firstLogin') === 'true';
      this.updateEmptyStateContent();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Method for the retry button in the error component
  retryLoad(): void {
    this.isCheckingEmptyState$.next(false);
    this._group2DashboardService.loadAllDashboardData();
  }

  /**
   * Load profile completion data
   */
  private loadProfileCompletion(): void {
    const userId = this.user?.id || this._authService.userId;

    if (!userId) {
      return;
    }

    this.profileCompletionLoading$.next(true);
    this.profileCompletionError$.next(null);

    this._userService
      .getProfileCompletion(userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.profileCompletion$.next(response.data);
          this.profileCompletionLoading$.next(false);
        },
        error: (error) => {
          this.profileCompletionError$.next(error.message || 'Failed to load profile completion');
          this.profileCompletionLoading$.next(false);
        },
      });
  }

  /**
   * Navigate to account settings page
   */
  public navigateToAccountSettings(): void {
    this._router.navigate(['/settings']);
  }

  /**
   * Get progress bar color based on completion percentage
   */
  public getProgressBarColor(percentage: number): string {
    if (percentage < 30) return '#EF4444'; // red-500
    if (percentage < 60) return '#F59E0B'; // amber-500
    if (percentage < 80) return '#3B82F6'; // blue-500
    return '#10B981'; // green-500
  }

  /**
   * Get progress bar background color based on completion percentage
   */
  public getProgressBarBgColor(percentage: number): string {
    if (percentage < 30) return '#FEE2E2'; // red-100
    if (percentage < 60) return '#FEF3C7'; // amber-100
    if (percentage < 80) return '#DBEAFE'; // blue-100
    return '#D1FAE5'; // green-100
  }

  /**
   * Update empty state content - After modal was shown, always show "Ready to get started!"
   */
  private updateEmptyStateContent(): void {
    // Check if profile is complete (completion >= 40%)
    const profileCompletion = this.profileCompletion$.value?.completionPercentage || 0;
    const isProfileComplete = profileCompletion >= 40;

    if (this.isFirstLogin && !isProfileComplete) {
      // First login + incomplete profile = Welcome + Complete profile
      this.emptyStateTitle$.next('Welcome to Xkorin!');
      this.emptyStateDescription$.next(
        "Let's get you started! Complete your profile to unlock all features and discover programs that match your project needs."
      );
      this.emptyStatePrimaryButtonText$.next('Complete my profile');
    } else {
      // Profile complete OR not first login = Ready to get started + Create project
      this.emptyStateTitle$.next('Ready to get started!');
      this.emptyStateDescription$.next(
        'Create your first project to structure your initiatives and access funding opportunities.'
      );
      this.emptyStatePrimaryButtonText$.next('Create my first project');
    }

    // Force change detection
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Check empty state logic for Group2 Dashboard
   * For Group2: Show empty state if:
   * - firstLogin is true (first time user)
   * - OR profile completion < 40%
   * - OR no projects created yet
   */
  private checkEmptyState(): void {
    this.profileCompletion$.pipe(takeUntil(this.destroy$)).subscribe((profileData) => {
      if (!this.user) {
        this.shouldShowEmptyState$.next(false);
        this.isCheckingEmptyState$.next(false);
        return;
      }

      // Only proceed if we have profile data
      if (!profileData) {
        return; // Wait for profile data
      }

      // Check if this is first login
      const isFirstLogin = localStorage.getItem('firstLogin') === 'true';

      // Check profile completion (< 40%)
      const hasLowProfileCompletion = profileData.completionPercentage < 40;

      // Show empty state ONLY for first login with incomplete profile
      if (isFirstLogin && hasLowProfileCompletion) {
        this.updateEmptyStateContent(); // Welcome + Complete profile
        this.shouldShowEmptyState$.next(true);
        this.isFirstTimeUser$.next(true);
        this.isCheckingEmptyState$.next(false);
        return;
      }

      // After profile completion + modal OR not first login = Normal dashboard
      this.shouldShowEmptyState$.next(false);
      this.isFirstTimeUser$.next(false);
      this.isCheckingEmptyState$.next(false);

      // Load dashboard data
      this._group2DashboardService.loadAllDashboardData();
    });
  }

  /**
   * Handle empty state primary action (go to profile settings)
   */
  onEmptyStatePrimaryAction(): void {
    // Check if this is first login with incomplete profile
    const profileCompletion = this.profileCompletion$.value?.completionPercentage || 0;
    const isProfileComplete = profileCompletion >= 40;

    if (this.isFirstLogin && !isProfileComplete) {
      // First login + incomplete profile = Go to settings
      this.navigateToAccountSettings();
    } else {
      // Profile complete OR not first login = Go to create project
      this.navigateToProjectsList();
    }
  }

  /**
   * Handle empty state secondary action (explore dashboard)
   */
  onEmptyStateSecondaryAction(): void {
    // Load dashboard data when user chooses to explore
    this._group2DashboardService.loadAllDashboardData();

    // Check if we should still show empty state after loading data
    this.state$.pipe(takeUntil(this.destroy$)).subscribe((dashboardState) => {
      if (dashboardState) {
        const projectCount = dashboardState?.stats?.myProjects?.total || 0;
        const noProjectsCreated = projectCount === 0;

        // If still no projects, keep empty state
        if (noProjectsCreated) {
          this.shouldShowEmptyState$.next(true);
          this.isFirstTimeUser$.next(true);
        } else {
          // If projects exist, show dashboard
          this.shouldShowEmptyState$.next(false);
          this.isFirstTimeUser$.next(false);
        }
      }
    });
  }

  // Method to navigate to open programs list
  navigateToOpenPrograms(): void {
    this._router.navigate(['program/list']);
  }

  // Method to navigate to open programs list
  navigateToProjectsList(): void {
    this._router.navigate(['project/list']);
  }

  // Method to navigate to applications list
  navigateToApplications(): void {
    // Ensure the Program List opens on the "My Applications" tab
    this._tabService.setActiveTab('my-candidatures');
    this._tabService.showTabIndicator();
    this._router.navigate(['program/list']);
  }

  //  Helper to format the vsAveragePercentage
  /**
   * Formats the percentage difference for display.
   * @param percentage The percentage value from the API.
   * @returns A formatted string for the template.
   */
  public formatVsAverage(percentage: number | null | undefined): string {
    if (typeof percentage !== 'number') {
      return ''; // Return empty if data is not available
    }

    const formattedPercentage = percentage.toFixed(2).replace('.', ',');
    const sign = percentage > 0 ? '+' : ''; // No sign for negative numbers as it's already there

    return `${sign} ${formattedPercentage} % vs the average resource seekers on Xkorin`;
  }

  // Chart helpers*****************************************************************************************************************************

  // Compute an adaptive step for the Y axis
  getOptimalYAxisStep(maxValue: number): number {
    if (maxValue <= 0) return 1;

    // Determine an appropriate step based on the max value
    if (maxValue <= 10) return 1;
    if (maxValue <= 20) return 2;
    if (maxValue <= 50) return 5;
    if (maxValue <= 100) return 10;
    if (maxValue <= 200) return 20;
    if (maxValue <= 500) return 50;
    if (maxValue <= 1000) return 100;

    // For very large values, use powers of 10
    const magnitude = Math.pow(10, Math.floor(Math.log10(maxValue)));
    const normalizedMax = maxValue / magnitude;

    if (normalizedMax <= 2) return magnitude / 5;
    if (normalizedMax <= 5) return magnitude / 2;
    return magnitude;
  }

  // Compute the top value for the Y axis
  getYAxisMax(maxValue: number): number {
    const step = this.getOptimalYAxisStep(maxValue);
    return Math.ceil(maxValue / step) * step;
  }

  // Generate Y-axis ticks
  getYAxisTicks(maxValue: number): number[] {
    const step = this.getOptimalYAxisStep(maxValue);
    const yMax = this.getYAxisMax(maxValue);
    const ticks: number[] = [];

    for (let i = 0; i <= yMax; i += step) {
      ticks.push(i);
    }

    return ticks;
  }

  // Ticks in descending order for display
  getYAxisTicksDescending(maxValue: number): number[] {
    return this.getYAxisTicks(maxValue).reverse();
  }

  trackByPhase(index: number, phase: any): any {
    return phase.name;
  }

  getPhaseYAxisTop(maxValue: number): number {
    const minTop = 4;
    const targetTicks = 8; // aim ~8 segments
    const top = Math.max(minTop, Math.ceil(maxValue));
    const step = Math.max(1, Math.ceil(top / targetTicks));
    return step * targetTicks;
  }

  getPhaseYAxisTicks(maxValue: number): number[] {
    const top = this.getPhaseYAxisTop(maxValue);
    const targetTicks = 8;
    const step = Math.max(1, Math.ceil(top / targetTicks));
    const ticks: number[] = [];
    for (let v = 0; v <= top; v += step) {
      ticks.push(v);
    }
    return ticks;
  }

  getPhaseYAxisTicksDescending(maxValue: number): number[] {
    return this.getPhaseYAxisTicks(maxValue).slice().reverse();
  }

  formatTwo(n: number | null | undefined): string {
    const v = Number(n ?? 0);
    return v.toString().padStart(2, '0');
  }

  // helper for Needs section*************************************************************************************************************
  /**
   * Handles the click on the "Define Needs" buttons.
   * Displays an information message if the conditions are not met.
   */
  public onDefineNeedsClick(): void {
    if (!this.currentState) return;

    // Scenario A: The user has no project
    if (this.currentState.stats?.myProjects?.total === 0) {
      this.showInfoMessage('A project is required to define needs.');
      return;
    }

    // Scenario B: The user has not applied to any program
    if (!this.currentState.appliedPrograms || this.currentState.appliedPrograms.length === 0) {
      this.showInfoMessage('You must apply to a program before defining needs.');
      return;
    }

    // Scenario C: The user is not at the correct step (logic to implement)
    const isAtCorrectStep = this.isUserAtNeedsDefinitionStage(this.currentState);
    if (!isAtCorrectStep) {
      this.showInfoMessage('This step will be unlocked later in your program journey.');
      return;
    }

    // If everything is fine, navigate
    // Replace 'this.navigateToApplications()' with the route to the user's task when backend will do tha api for actions
    this.navigateToApplications();
  }

  /**
   * Displays an information message at the bottom of the screen (snackbar).
   */
  private showInfoMessage(message: string): void {
    this._snackBar.open(message, 'Close', {
      duration: 5000, // The message disappears after 5 seconds
      verticalPosition: 'bottom',
      horizontalPosition: 'center',
    });
  }

  /**
   * BUSINESS LOGIC (to be implemented by you)
   * Determines if the user is at the needs definition stage.
   */
  private isUserAtNeedsDefinitionStage(state: Group2DashboardState): boolean {
    // YOUR LOGIC HERE
    // For now, returns 'true' to allow navigation if the basic conditions are met.
    return true;
  }

  /**
   * Returns true if the user has no personal data in any phase (all 'me' values are 0)
   */
  public hasNoUserPhaseData(phaseData: any): boolean {
    if (!phaseData || !Array.isArray(phaseData.phases)) return false;
    return phaseData.phases.every((p: any) => p.me === 0);
  }
}
