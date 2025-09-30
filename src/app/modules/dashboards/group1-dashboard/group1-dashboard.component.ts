import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  Group1DashboardService,
  Group1DashboardState,
} from 'app/core/dasboards/group1-dashboard/group1-dashboard.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { Observable, BehaviorSubject } from 'rxjs';
import { AuthService } from 'app/core/auth/auth.service';
import { User, ProfileCompletionData } from 'app/core/user/user.types';
import { UserService } from 'app/core/user/user.service';
import { StatCardComponent } from 'app/modules/shared/stat-card/stat-card.component';
import { map, catchError } from 'rxjs/operators';
import { EmptyDashboardStateComponent } from 'app/modules/shared/empty-dashboard-state/empty-dashboard-state.component';

@Component({
  selector: 'app-group1-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatTooltipModule,
    PageErrorComponent,
    StatCardComponent,
    EmptyDashboardStateComponent,
  ],
  templateUrl: './group1-dashboard.component.html',
  styleUrls: ['./group1-dashboard.component.scss'],
})
export class Group1DashboardComponent implements OnInit {
  public state$: Observable<Group1DashboardState>;
  private currentState: Group1DashboardState | null = null;
  public user: User | null = null;

  // Profile completion properties
  public profileCompletion$ = new BehaviorSubject<ProfileCompletionData | null>(null);
  public profileCompletionLoading$ = new BehaviorSubject<boolean>(false);
  public profileCompletionError$ = new BehaviorSubject<string | null>(null);

  // Simple onboarding properties (frontend-only)
  public isFirstTimeUser$ = new BehaviorSubject<boolean>(false);
  public shouldShowEmptyState$ = new BehaviorSubject<boolean>(false);

  constructor(
    private _group1DashboardService: Group1DashboardService,
    private _authService: AuthService,
    private _router: Router,
    private _userService: UserService
  ) {
    this.state$ = this._group1DashboardService.state$;
  }

  ngOnInit(): void {
    // Get the user information from AuthService
    this.user = this._authService.user;

    // Check if user is first time BEFORE loading dashboard data
    this.checkFirstTimeUser();

    // Subscribe to shouldShowEmptyState to load dashboard data when appropriate
    this.shouldShowEmptyState$.subscribe((shouldShowEmpty) => {
      if (!shouldShowEmpty) {
        this._group1DashboardService.loadAllDashboardData();
      }
    });

    this.state$.subscribe((state) => {
      this.currentState = state;
    });

    // Load profile completion data with a slight delay to ensure user data is available
    setTimeout(() => {
      this.loadProfileCompletion();
    }, 100);
  }

  // Method for the retry button in the error component
  retryLoad(): void {
    this._group1DashboardService.loadAllDashboardData();
  }

  /**
   * Load profile completion data
   */
  private loadProfileCompletion(): void {
    const userId = this.user?.id || this._authService.userId;
    if (!userId) {
      this.profileCompletionError$.next('User ID not available');
      return;
    }

    this.profileCompletionLoading$.next(true);
    this.profileCompletionError$.next(null);

    this._userService
      .getProfileCompletion(userId)
      .pipe(
        map((response) => response.data),
        catchError((error) => {
          this.profileCompletionError$.next('Failed to load profile completion data');
          return [];
        })
      )
      .subscribe({
        next: (data: ProfileCompletionData) => {
          this.profileCompletion$.next(data);
          this.profileCompletionLoading$.next(false);
        },
        error: (error) => {
          this.profileCompletionError$.next('Failed to load profile completion data');
          this.profileCompletionLoading$.next(false);
        },
      });
  }

  /**
   * Navigate to account settings
   */
  navigateToAccountSettings(): void {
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
   * Check if user is first time and should show empty state (frontend-only logic)
   */
  private checkFirstTimeUser(): void {
    if (!this.user) {
      this.shouldShowEmptyState$.next(false);
      return;
    }

    // Simple frontend-only detection based on available data
    const hasNeverLoggedIn = !this.user.alreadyLogin;
    const hasMinimalProfile = !this.user.avatar && !this.user.company && !this.user.institution;

    // Consider first time if never logged in OR has very minimal profile
    const isFirstTime = hasNeverLoggedIn || hasMinimalProfile;
    this.isFirstTimeUser$.next(isFirstTime);
    this.shouldShowEmptyState$.next(isFirstTime);

    // Also listen to profile completion changes to update the state
    this.profileCompletion$.subscribe((profileData) => {
      if (profileData) {
        const shouldShow = profileData.completionPercentage < 40 && isFirstTime;
        this.shouldShowEmptyState$.next(!!shouldShow);
      }
    });
  }

  /**
   * Handle empty state primary action (go to profile settings)
   */
  onEmptyStatePrimaryAction(): void {
    this.navigateToAccountSettings();
  }

  /**
   * Handle empty state secondary action (explore dashboard)
   */
  onEmptyStateSecondaryAction(): void {
    this.shouldShowEmptyState$.next(false);
    // User chose to explore, so they're no longer "first time" for this session
    this.isFirstTimeUser$.next(false);
    // Load dashboard data now that user wants to explore
    this._group1DashboardService.loadAllDashboardData();
  }

  // Chart helpers for Leave No One Behind chart
  getYAxisMax(maxValue: number): number {
    return Math.max(maxValue, 4);
  }

  getYAxisTicks(maxValue: number): number[] {
    const max = this.getYAxisMax(maxValue);
    const ticks: number[] = [];
    const step = Math.max(1, Math.ceil(max / 5));

    for (let i = 0; i <= max; i += step) {
      ticks.push(i);
    }

    return ticks;
  }

  getYAxisTicksDescending(maxValue: number): number[] {
    return this.getYAxisTicks(maxValue).reverse();
  }

  // Helper to check if chart has data
  hasChartData(chartData: any[]): boolean {
    if (!chartData || !Array.isArray(chartData)) return false;
    return chartData.some((item) => item.total > 0);
  }

  // Helper to check if overview has data
  hasOverviewData(overview: any): boolean {
    if (!overview) return false;
    return overview.programmesKnow !== null && overview.programmesKnow !== undefined;
  }

  // Helper to check if geographic data has data
  hasGeographicData(geographicData: any): boolean {
    if (!geographicData) return false;

    // Check if it has distribution array (actual structure)
    if (geographicData.distribution && Array.isArray(geographicData.distribution)) {
      return geographicData.distribution.length > 0;
    }

    // Check if it has locations array (fallback)
    if (geographicData.locations && Array.isArray(geographicData.locations)) {
      return geographicData.locations.length > 0;
    }

    // Check if it has data array (alternative structure)
    if (geographicData.data && Array.isArray(geographicData.data)) {
      return geographicData.data.length > 0;
    }

    // Check if it's an array itself
    if (Array.isArray(geographicData)) {
      return geographicData.length > 0;
    }

    return false;
  }

  // Helper to check if resources data has data
  hasResourcesData(resourcesData: any): boolean {
    if (!resourcesData || !resourcesData.chartData) return false;
    return Array.isArray(resourcesData.chartData) && resourcesData.chartData.length > 0;
  }

  // Helper to check if index data has data
  hasIndexData(indexData: any): boolean {
    if (!indexData) return false;
    return indexData.averageIndex !== null && indexData.averageIndex !== undefined;
  }

  // Helper to format numbers with leading zero
  formatNumber(n: number | null | undefined): string {
    const value = Number(n ?? 0);
    return value.toString().padStart(2, '0');
  }

  // Helper to get the maximum value from chart data
  getMaxChartValue(chartData: any[]): number {
    if (!chartData || !Array.isArray(chartData)) return 4;
    const maxValue = Math.max(...chartData.map((item) => item.total));
    return Math.max(maxValue, 4);
  }

  // Gender distribution chart helpers
  hasGenderData(genderData: any): boolean {
    return genderData && genderData.total > 0;
  }

  getGenderChartSegments(distribution: any[]): any[] {
    if (!distribution || !Array.isArray(distribution)) return [];

    let currentAngle = 0;
    const segments = distribution.map((item) => {
      const percentage = item.percentage || 0;
      const angle = (percentage / 100) * 360;

      const segment = {
        ...item,
        startAngle: currentAngle,
        endAngle: currentAngle + angle,
        angle: angle,
        largeArcFlag: angle > 180 ? 1 : 0,
      };

      currentAngle += angle;
      return segment;
    });

    return segments; // Return all segments, including those with 0%
  }

  // Helper to create SVG path for donut segment
  createArcPath(
    centerX: number,
    centerY: number,
    radius: number,
    innerRadius: number,
    startAngle: number,
    endAngle: number
  ): string {
    // Handle full circle case (360 degrees)
    if (endAngle - startAngle >= 360) {
      return [
        'M',
        centerX - radius,
        centerY,
        'A',
        radius,
        radius,
        0,
        1,
        1,
        centerX + radius,
        centerY,
        'A',
        radius,
        radius,
        0,
        1,
        1,
        centerX - radius,
        centerY,
        'M',
        centerX - innerRadius,
        centerY,
        'A',
        innerRadius,
        innerRadius,
        0,
        1,
        0,
        centerX + innerRadius,
        centerY,
        'A',
        innerRadius,
        innerRadius,
        0,
        1,
        0,
        centerX - innerRadius,
        centerY,
        'Z',
      ].join(' ');
    }

    const startAngleRad = (startAngle - 90) * (Math.PI / 180);
    const endAngleRad = (endAngle - 90) * (Math.PI / 180);

    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

    const x1 = centerX + radius * Math.cos(startAngleRad);
    const y1 = centerY + radius * Math.sin(startAngleRad);
    const x2 = centerX + radius * Math.cos(endAngleRad);
    const y2 = centerY + radius * Math.sin(endAngleRad);

    const x3 = centerX + innerRadius * Math.cos(endAngleRad);
    const y3 = centerY + innerRadius * Math.sin(endAngleRad);
    const x4 = centerX + innerRadius * Math.cos(startAngleRad);
    const y4 = centerY + innerRadius * Math.sin(startAngleRad);

    return [
      'M',
      x1,
      y1,
      'A',
      radius,
      radius,
      0,
      largeArcFlag,
      1,
      x2,
      y2,
      'L',
      x3,
      y3,
      'A',
      innerRadius,
      innerRadius,
      0,
      largeArcFlag,
      0,
      x4,
      y4,
      'Z',
    ].join(' ');
  }

  // Helper methods for programs table
  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  formatCurrency(amount: number): string {
    if (!amount || amount === 0) return '0 €';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  // Navigation methods
  navigateToProgramsList(): void {
    this._router.navigate(['/programs/list']);
  }

  // Category color mapping for the confidence index
  getCategoryColor(category: string): string {
    const colorMap: { [key: string]: string } = {
      'AA+': '#10B981', // green-500
      AA: '#10B981',
      'AA-': '#10B981',
      'A+': '#34D399', // green-400
      A: '#34D399',
      'A-': '#34D399',
      'B+': '#FCD34D', // yellow-300
      B: '#FCD34D',
      'B-': '#FCD34D',
      'C+': '#F59E0B', // amber-500
      C: '#F59E0B',
      'C-': '#F59E0B',
      'D+': '#EF4444', // red-500
      D: '#EF4444',
      'D-': '#EF4444',
      'O-CC': '#10B981', // green-500 for O-CC
    };
    return colorMap[category] || '#6B7280'; // default gray-500
  }

  // Category offset mapping for the progress circle (dasharray = 251)
  getCategoryOffset(category: string): number {
    const offsetMap: { [key: string]: number } = {
      'AA+': 40, // ~85% progress
      AA: 50,
      'AA-': 60,
      'A+': 70, // ~75% progress
      A: 80,
      'A-': 90,
      'B+': 100, // ~65% progress
      B: 110,
      'B-': 120,
      'C+': 130, // ~55% progress
      C: 140,
      'C-': 150,
      'D+': 160, // ~40% progress
      D: 170,
      'D-': 180,
      'O-CC': 50, // ~80% progress for O-CC
    };
    return offsetMap[category] || 125; // default ~50% progress
  }

  // Resources Needs Chart Helper Methods
  getMeData(): any {
    if (!this.currentState?.resourcesNeeds?.chartData) return null;
    return this.currentState.resourcesNeeds.chartData.find((item) => item.category === 'Me');
  }

  getXkorinData(): any {
    if (!this.currentState?.resourcesNeeds?.chartData) return null;
    return this.currentState.resourcesNeeds.chartData.find(
      (item) => item.category === 'All Xkorin Programs'
    );
  }

  // Financial Needs Methods
  getFinancialMeValue(): number {
    const meData = this.getMeData();
    if (!meData) return 0;
    return meData.financialApproved + meData.financialRejected;
  }

  getFinancialMeApprovedPercentage(): number {
    const meData = this.getMeData();
    if (!meData) return 0;
    const total = this.getFinancialMeValue();
    if (total === 0) return 0;
    return (meData.financialApproved / total) * 100;
  }

  getFinancialMeRejectedPercentage(): number {
    const meData = this.getMeData();
    if (!meData) return 0;
    const total = this.getFinancialMeValue();
    if (total === 0) return 0;
    return (meData.financialRejected / total) * 100;
  }

  getFinancialXkorinValue(): number {
    const xkorinData = this.getXkorinData();
    if (!xkorinData) return 0;
    return xkorinData.financialApproved + xkorinData.financialRejected;
  }

  getFinancialXkorinApprovedPercentage(): number {
    const xkorinData = this.getXkorinData();
    if (!xkorinData) return 0;
    const total = this.getFinancialXkorinValue();
    if (total === 0) return 0;
    return (xkorinData.financialApproved / total) * 100;
  }

  getFinancialXkorinRejectedPercentage(): number {
    const xkorinData = this.getXkorinData();
    if (!xkorinData) return 0;
    const total = this.getFinancialXkorinValue();
    if (total === 0) return 0;
    return (xkorinData.financialRejected / total) * 100;
  }

  // Material Needs Methods
  getMaterialMeValue(): number {
    const meData = this.getMeData();
    if (!meData) return 0;
    return meData.materialApproved + meData.materialRejected;
  }

  getMaterialMeApprovedPercentage(): number {
    const meData = this.getMeData();
    if (!meData) return 0;
    const total = this.getMaterialMeValue();
    if (total === 0) return 0;
    return (meData.materialApproved / total) * 100;
  }

  getMaterialMeRejectedPercentage(): number {
    const meData = this.getMeData();
    if (!meData) return 0;
    const total = this.getMaterialMeValue();
    if (total === 0) return 0;
    return (meData.materialRejected / total) * 100;
  }

  getMaterialXkorinValue(): number {
    const xkorinData = this.getXkorinData();
    if (!xkorinData) return 0;
    return xkorinData.materialApproved + xkorinData.materialRejected;
  }

  getMaterialXkorinApprovedPercentage(): number {
    const xkorinData = this.getXkorinData();
    if (!xkorinData) return 0;
    const total = this.getMaterialXkorinValue();
    if (total === 0) return 0;
    return (xkorinData.materialApproved / total) * 100;
  }

  getMaterialXkorinRejectedPercentage(): number {
    const xkorinData = this.getXkorinData();
    if (!xkorinData) return 0;
    const total = this.getMaterialXkorinValue();
    if (total === 0) return 0;
    return (xkorinData.materialRejected / total) * 100;
  }

  // Index Percentage Calculation
  getIndexPercentage(): number {
    if (!this.currentState?.averageIndex?.averageIndex) return 0;
    const maxValue = 6080;
    const currentValue = this.currentState.averageIndex.averageIndex;
    return Math.min((currentValue / maxValue) * 100, 100);
  }

  getIndexStrokeDashoffset(): number {
    const percentage = this.getIndexPercentage();
    const circumference = 251.2; // 2 * π * 40
    return circumference - (percentage / 100) * circumference;
  }
}
