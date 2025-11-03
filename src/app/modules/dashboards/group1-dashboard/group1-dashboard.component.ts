import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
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
import { Observable, BehaviorSubject, combineLatest, Subject } from 'rxjs';
import { AuthService } from 'app/core/auth/auth.service';
import { User, ProfileCompletionData } from 'app/core/user/user.types';
import { UserService } from 'app/core/user/user.service';
import { StatCardComponent } from 'app/modules/shared/stat-card/stat-card.component';
import { map, catchError, takeUntil } from 'rxjs/operators';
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
export class Group1DashboardComponent implements OnInit, OnDestroy {
  public state$: Observable<Group1DashboardState>;
  private currentState: Group1DashboardState | null = null;
  public user: User | null = null;
  private destroy$ = new Subject<void>();

  // Profile completion properties
  public profileCompletion$ = new BehaviorSubject<ProfileCompletionData | null>(null);
  public profileCompletionLoading$ = new BehaviorSubject<boolean>(false);
  public profileCompletionError$ = new BehaviorSubject<string | null>(null);

  // Simple onboarding properties (frontend-only)
  public isFirstTimeUser$ = new BehaviorSubject<boolean>(false);
  public shouldShowEmptyState$ = new BehaviorSubject<boolean>(false);
  public isCheckingEmptyState$ = new BehaviorSubject<boolean>(true);

  // Selected SDGs by user's programs (temporary mock data - should come from API)
  public selectedSdgs = new Set([1, 3, 4, 6, 8, 11, 13, 16]); // Example: SDGs selected by user's programs

  // SDGs (Sustainable Development Goals) data with official colors and Material icons
  public sdgsData = [
    {
      number: 1,
      title: 'NO POVERTY',
      description: 'End poverty in all its forms everywhere',
      color: '#e5243b',
      icon: 'group', // Family/group of people
    },
    {
      number: 2,
      title: 'ZERO HUNGER',
      description: 'End hunger, achieve food security and improved nutrition',
      color: '#dda63a',
      icon: 'restaurant', // Bowl/food
    },
    {
      number: 3,
      title: 'GOOD HEALTH AND WELL-BEING',
      description: 'Ensure healthy lives and promote well-being for all',
      color: '#4c9f38',
      icon: 'favorite', // Heart
    },
    {
      number: 4,
      title: 'QUALITY EDUCATION',
      description: 'Ensure inclusive and equitable quality education',
      color: '#c5192d',
      icon: 'school', // Book/education
    },
    {
      number: 5,
      title: 'GENDER EQUALITY',
      description: 'Achieve gender equality and empower all women and girls',
      color: '#ff3a21',
      icon: 'wc', // Gender equality symbol
    },
    {
      number: 6,
      title: 'CLEAN WATER AND SANITATION',
      description: 'Ensure availability and sustainable management of water',
      color: '#26bde2',
      icon: 'water_drop', // Water drop
    },
    {
      number: 7,
      title: 'AFFORDABLE AND CLEAN ENERGY',
      description: 'Ensure access to affordable, reliable, sustainable energy',
      color: '#fcc30b',
      icon: 'wb_sunny', // Sun
    },
    {
      number: 8,
      title: 'DECENT WORK AND ECONOMIC GROWTH',
      description: 'Promote sustained, inclusive economic growth',
      color: '#a21942',
      icon: 'trending_up', // Growth chart
    },
    {
      number: 9,
      title: 'INDUSTRY, INNOVATION AND INFRASTRUCTURE',
      description: 'Build resilient infrastructure, promote innovation',
      color: '#fd6925',
      icon: 'precision_manufacturing', // Industry/manufacturing
    },
    {
      number: 10,
      title: 'REDUCED INEQUALITIES',
      description: 'Reduce inequality within and among countries',
      color: '#dd1367',
      icon: 'balance', // Balance/equality
    },
    {
      number: 11,
      title: 'SUSTAINABLE CITIES AND COMMUNITIES',
      description: 'Make cities and human settlements inclusive, safe',
      color: '#fd9d24',
      icon: 'location_city', // Buildings/city
    },
    {
      number: 12,
      title: 'RESPONSIBLE CONSUMPTION AND PRODUCTION',
      description: 'Ensure sustainable consumption and production patterns',
      color: '#bf8b2e',
      icon: 'recycling', // Recycling symbol
    },
    {
      number: 13,
      title: 'CLIMATE ACTION',
      description: 'Take urgent action to combat climate change',
      color: '#3f7e44',
      icon: 'visibility', // Eye/Earth
    },
    {
      number: 14,
      title: 'LIFE BELOW WATER',
      description: 'Conserve and sustainably use the oceans, seas',
      color: '#0a97d9',
      icon: 'waves', // Fish/water waves
    },
    {
      number: 15,
      title: 'LIFE ON LAND',
      description: 'Protect, restore and promote sustainable use of ecosystems',
      color: '#56c02b',
      icon: 'park', // Tree/nature
    },
    {
      number: 16,
      title: 'PEACE, JUSTICE AND STRONG INSTITUTIONS',
      description: 'Promote peaceful and inclusive societies for sustainable development',
      color: '#00689d',
      icon: 'security', // Shield/protection
    },
    {
      number: 17,
      title: 'PARTNERSHIPS FOR THE GOALS',
      description: 'Strengthen the means of implementation and revitalize partnerships',
      color: '#19486a',
      icon: 'handshake', // Partnership/cooperation
    },
  ];

  // Dynamic empty state content - using BehaviorSubject for change detection
  public emptyStateTitle$ = new BehaviorSubject<string>('');
  public emptyStateDescription$ = new BehaviorSubject<string>('');
  public emptyStatePrimaryButtonText$ = new BehaviorSubject<string>('');
  public isFirstLogin: boolean = false;

  // Force template re-render
  public emptyStateKey$ = new BehaviorSubject<number>(0);

  constructor(
    private _group1DashboardService: Group1DashboardService,
    private _authService: AuthService,
    private _router: Router,
    private _userService: UserService,
    private _changeDetectorRef: ChangeDetectorRef
  ) {
    this.state$ = this._group1DashboardService.state$;
  }

  ngOnInit(): void {
    // Get the user information from AuthService
    this.user = this._authService.user;
    this.isFirstLogin = localStorage.getItem('firstLogin') === 'true';
    this.updateEmptyStateContent(); // Set initial content

    this.state$.pipe(takeUntil(this.destroy$)).subscribe((state) => {
      this.currentState = state;
    });

    // Listen for profile completion changes to update empty state content
    this.profileCompletion$.pipe(takeUntil(this.destroy$)).subscribe((profileData) => {
      if (profileData) {
        this.updateEmptyStateContent();
      }
    });

    // Check if we should load dashboard data immediately (not first login)
    const isFirstLogin = localStorage.getItem('firstLogin') === 'true';
    if (!isFirstLogin) {
      // Not first login - load dashboard data immediately
      this._group1DashboardService.loadAllDashboardData();
    }

    // Load profile completion data with a slight delay to ensure user data is available
    setTimeout(() => {
      this.loadProfileCompletion();
      // Re-check empty state after profile completion is loaded
      this.checkEmptyStateFromProfileData();
    }, 100);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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
        }),
        takeUntil(this.destroy$)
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
   * Check empty state based on user data only (immediate check)
   * This prevents loading dashboard data if we can already determine empty state
   */
  private checkEmptyStateFromUserData(): void {
    if (!this.user) {
      this.shouldShowEmptyState$.next(false);
      return;
    }

    // Check if organization info is default (same as user)
    const orgName = this.user.organization?.name || '';
    const orgEmail = this.user.organization?.email || '';
    const userName = this.user.name || '';
    const userEmail = this.user.email || '';

    const organizationNotCustomized = orgName === userName && orgEmail === userEmail;

    // If organization is customized, we know we won't show empty state
    if (!organizationNotCustomized) {
      this.shouldShowEmptyState$.next(false);
      // Note: loadAllDashboardData() is now called in ngOnInit() when not first login
    }
    // If organization is not customized, we need to wait for profile completion data
  }

  /**
   * Update empty state content based on firstLogin and profile completion
   */
  private updateEmptyStateContent(): void {
    // Check if profile is complete (completion >= 40%)
    const profileCompletion = this.profileCompletion$.value?.completionPercentage || 0;
    const isProfileComplete = profileCompletion >= 40;

    // Check if organization is customized (different from user name)
    const orgName = this.user.organization?.name || '';
    const userName = this.user.name || '';
    const organizationNotCustomized = orgName === userName;

    if (this.isFirstLogin && !isProfileComplete) {
      // First login + incomplete profile = Welcome + Complete profile
      this.emptyStateTitle$.next('Welcome to Xkorin!');
      this.emptyStateDescription$.next(
        "Let's get you started! Complete your profile to unlock all features and begin managing your programs and funding initiatives."
      );
      this.emptyStatePrimaryButtonText$.next('Complete my profile');
    } else if (this.isFirstLogin && isProfileComplete && organizationNotCustomized) {
      // First login + profile complete + organization not customized = Customize organization
      this.emptyStateTitle$.next('Customize your organization');
      this.emptyStateDescription$.next(
        "Your organization is currently set to your personal name. Let's customize it to reflect your institution's identity and start managing your programs effectively."
      );
      this.emptyStatePrimaryButtonText$.next('Customize organization');
    } else {
      // Profile complete + organization customized OR not first login = Ready to get started + Create program
      this.emptyStateTitle$.next('Ready to get started!');
      this.emptyStateDescription$.next(
        'Create your first program to start managing beneficiaries, tracking funding, and measuring the impact of your initiatives.'
      );
      this.emptyStatePrimaryButtonText$.next('Create my first program');
    }

    // Force change detection
    this._changeDetectorRef.detectChanges();
  }

  /**
   * Check empty state after profile completion data is loaded
   * For Group1: Show empty state if:
   * - Profile completion < 40%
   * - Organization name equals user name (not customized)
   * - Organization email equals user email (not customized)
   * - No programs created yet
   */
  private checkEmptyStateFromProfileData(): void {
    combineLatest([this.profileCompletion$, this.state$])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([profileData, dashboardState]) => {
        if (!this.user) {
          this.shouldShowEmptyState$.next(false);
          return;
        }

        // Check profile completion (< 40%)
        const hasLowProfileCompletion = profileData ? profileData.completionPercentage < 40 : false;

        // Check if organization info is default (same as user)
        const orgName = this.user.organization?.name || '';
        const orgEmail = this.user.organization?.email || '';
        const userName = this.user.name || '';
        const userEmail = this.user.email || '';

        const organizationNotCustomized = orgName === userName && orgEmail === userEmail;

        // Check if no programs created
        const programCount = dashboardState?.overview?.programmesKnow || 0;
        const noProgramsCreated = programCount === 0;

        // Show empty state for first login (regardless of profile completion)
        const isFirstLogin = localStorage.getItem('firstLogin') === 'true';

        if (isFirstLogin) {
          this.updateEmptyStateContent(); // Welcome + Complete profile
          this.isFirstTimeUser$.next(true);
          this.shouldShowEmptyState$.next(true);
        } else {
          // Not first login = Normal dashboard
          this.isFirstTimeUser$.next(false);
          this.shouldShowEmptyState$.next(false);
          // Note: loadAllDashboardData() is now called in ngOnInit() when not first login
        }

        this.isCheckingEmptyState$.next(false);
      });
  }

  /**
   * Handle empty state primary action (go to profile settings or customize organization)
   */
  onEmptyStatePrimaryAction(): void {
    // Check if profile is complete (completion >= 40%)
    const profileCompletion = this.profileCompletion$.value?.completionPercentage || 0;
    const isProfileComplete = profileCompletion >= 40;

    // Check if organization is customized (different from user name)
    const orgName = this.user.organization?.name || '';
    const userName = this.user.name || '';
    const organizationNotCustomized = orgName === userName;

    if (this.isFirstLogin && !isProfileComplete) {
      // First login + incomplete profile = Go to settings
      this.navigateToAccountSettings();
    } else if (this.isFirstLogin && isProfileComplete && organizationNotCustomized) {
      // First login + profile complete + organization not customized = Go to settings to customize organization
      this.navigateToAccountSettings();
    } else {
      // Profile complete + organization customized OR not first login = Go to create program
      this.navigateToProgramsList();
    }
  }

  /**
   * Handle empty state secondary action (explore dashboard)
   */
  onEmptyStateSecondaryAction(): void {
    this.shouldShowEmptyState$.next(false);
    this.isFirstTimeUser$.next(false);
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

    if (geographicData.distribution && Array.isArray(geographicData.distribution)) {
      return geographicData.distribution.length > 0;
    }

    if (geographicData.locations && Array.isArray(geographicData.locations)) {
      return geographicData.locations.length > 0;
    }

    if (geographicData.data && Array.isArray(geographicData.data)) {
      return geographicData.data.length > 0;
    }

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

    return segments;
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
      'AA+': '#10B981',
      AA: '#10B981',
      'AA-': '#10B981',
      'A+': '#34D399',
      A: '#34D399',
      'A-': '#34D399',
      'B+': '#FCD34D',
      B: '#FCD34D',
      'B-': '#FCD34D',
      'C+': '#F59E0B',
      C: '#F59E0B',
      'C-': '#F59E0B',
      'D+': '#EF4444',
      D: '#EF4444',
      'D-': '#EF4444',
      'O-CC': '#10B981',
    };
    return colorMap[category] || '#6B7280';
  }

  // Category offset mapping for the progress circle (dasharray = 251)
  getCategoryOffset(category: string): number {
    const offsetMap: { [key: string]: number } = {
      'AA+': 40,
      AA: 50,
      'AA-': 60,
      'A+': 70,
      A: 80,
      'A-': 90,
      'B+': 100,
      B: 110,
      'B-': 120,
      'C+': 130,
      C: 140,
      'C-': 150,
      'D+': 160,
      D: 170,
      'D-': 180,
      'O-CC': 50,
    };
    return offsetMap[category] || 125;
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
    const circumference = 251.2;
    return circumference - (percentage / 100) * circumference;
  }

  // SDG Helper Methods
  isSdgSelected(sdgNumber: number): boolean {
    return this.selectedSdgs.has(sdgNumber);
  }

  getSelectedSdgsCount(): number {
    return this.selectedSdgs.size;
  }

  getPriorityGoalsCount(): number {
    return Math.min(3, this.selectedSdgs.size);
  }
}
