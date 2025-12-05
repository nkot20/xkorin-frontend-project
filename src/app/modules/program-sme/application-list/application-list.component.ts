// application-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  Observable,
  BehaviorSubject,
  combineLatest,
  map,
  Subscription,
  Subject,
  startWith,
} from 'rxjs';
import { ProgramSmeService } from 'app/core/program-sme/program-sme.service';
import { Router } from '@angular/router';
import { Candidature } from 'app/core/program-application/program-application.types';
import { TabService } from 'app/core/tab/tab.service';
import { AuthService } from 'app/core/auth/auth.service';
import { EmptyStateComponent, EmptyStateButton } from 'app/modules/shared/empty-state';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import {
  PaginationComponent,
  PaginationData,
  PaginationEvent,
} from 'app/modules/shared/pagination';

@Component({
  selector: 'app-application-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressBarModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    EmptyStateComponent,
    PageErrorComponent,
    PaginationComponent,
  ],
  templateUrl: './application-list.component.html',
  styleUrls: ['./application-list.component.scss'],
})
export class ApplicationListComponent implements OnInit {
  candidatures$: Observable<Candidature[]>;
  filteredCandidatures$: Observable<Candidature[]>;
  paginatedCandidatures$: Observable<Candidature[]>;
  selectedStatus: string = 'All Statuses';
  selectedDate: string = 'All Date';
  searchText: string = '';

  private tabIndicatorSubscription: Subscription;

  // Array for skeleton loader
  skeletonArray = Array(3).fill(0);

  // Pagination properties
  currentPage: number = 1;
  itemsPerPage: number = 6;
  totalItems: number = 0;
  totalPages: number = 0;

  // Pagination component data
  paginationData: PaginationData = {
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    itemsPerPage: 6,
    showInfo: true,
    maxVisiblePages: 5,
  };

  // Pagination subject for reactive updates
  private paginationSubject = new Subject<{ currentPage: number; itemsPerPage: number }>();

  // Subject for filtering
  private searchTextSubject = new BehaviorSubject<string>('');
  private statusFilterSubject = new BehaviorSubject<string>('All Statuses');
  private dateFilterSubject = new BehaviorSubject<string>('All Date');

  // Filter options
  statusOptions: string[] = [
    'All Statuses',
    'locked',
    'pending_action',
    'pending_review',
    'completed',
    'rejected',
  ];
  dateOptions: string[] = ['All Date', 'Today', 'This Week', 'This Month', 'This Year'];

  // Loading state
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  constructor(
    private programSmeService: ProgramSmeService,
    private router: Router,
    private tabService: TabService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Fetch state
    this.loading$ = this.programSmeService.candidatureState$.pipe(map((state) => state.loading));

    this.error$ = this.programSmeService.candidatureState$.pipe(map((state) => state.error));

    // Fetch candidature
    this.candidatures$ = this.programSmeService.candidatureState$.pipe(
      map((state) => state.candidatures)
    );

    // Filter config
    this.setupFiltering();

    // Setup pagination
    this.setupPagination();

    // Load data
    this.loadCandidatures();

    // Hide tab indicator when component is loaded
    this.tabIndicatorSubscription = this.tabService.tabIndicator$.subscribe((indicator) => {
      if (indicator) {
        // Hide indicator after component is displayed
        setTimeout(() => {
          this.tabService.hideTabIndicator();
        }, 1000);
      }
    });
  }

  ngOnDestroy(): void {
    // Clean up subscription
    if (this.tabIndicatorSubscription) {
      this.tabIndicatorSubscription.unsubscribe();
    }
  }

  // getter usagerId
  get currentUsagerId(): string {
    return this.authService.usagerId;
  }

  // getter usagerId
  get currentUserId(): string {
    return this.authService.userId;
  }

  // getter currentUserOrganisationId
  get currentUserOrganisationId(): string {
    return this.authService.userOrganisationId;
  }

  loadCandidatures(): void {
    // load candidature
    this.programSmeService.getUserCandidatures(this.currentUserOrganisationId);
  }

  setupFiltering(): void {
    // Combine filters and applications
    this.filteredCandidatures$ = combineLatest([
      this.candidatures$,
      this.searchTextSubject,
      this.statusFilterSubject,
      this.dateFilterSubject,
    ]).pipe(
      map(([candidatures, searchText, statusFilter, dateFilter]) => {
        const filtered = candidatures.filter((candidature) => {
          // Filter by search text
          const matchesSearch =
            searchText === '' ||
            candidature.program?.name?.toLowerCase().includes(searchText.toLowerCase()) ||
            candidature.project?.title?.toLowerCase().includes(searchText.toLowerCase()) ||
            candidature.program?.name?.toLowerCase().includes(searchText.toLowerCase());

          // Filter by status (check both program status and user status)
          const phaseId = candidature.currentStep?.phaseId;
          const phaseName = typeof phaseId === 'object' ? phaseId?.name : null;
          const matchesStatus =
            statusFilter === 'All Statuses' ||
            phaseName === statusFilter ||
            candidature.currentStep?.userStatus === statusFilter;

          // Filter by date
          const matchesDate = this.applyDateFilter(candidature, dateFilter);

          return matchesSearch && matchesStatus && matchesDate;
        });

        // Update pagination data
        this.totalItems = filtered.length;
        this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        this.updatePagination();

        // Trigger pagination update
        this.paginationSubject.next({
          currentPage: this.currentPage,
          itemsPerPage: this.itemsPerPage,
        });

        return filtered;
      })
    );
  }

  setupPagination(): void {
    // Setup paginated candidatures with reactive pagination
    this.paginatedCandidatures$ = combineLatest([
      this.filteredCandidatures$,
      this.paginationSubject.pipe(startWith({ currentPage: 1, itemsPerPage: 6 })),
    ]).pipe(
      map(([candidatures, pagination]) => {
        const startIndex = (pagination.currentPage - 1) * pagination.itemsPerPage;
        const endIndex = startIndex + pagination.itemsPerPage;
        return candidatures.slice(startIndex, endIndex);
      })
    );

    // Initialize pagination data and trigger initial pagination
    this.updatePagination();
    this.paginationSubject.next({ currentPage: this.currentPage, itemsPerPage: this.itemsPerPage });
  }

  filterCandidatures(): void {
    // Reset to first page when filtering
    this.currentPage = 1;
    this.updatePagination();

    // Update filter topics
    this.searchTextSubject.next(this.searchText);
    this.statusFilterSubject.next(this.selectedStatus);
    this.dateFilterSubject.next(this.selectedDate);
  }

  applyDateFilter(candidature: Candidature, dateFilter: string): boolean {
    if (dateFilter === 'All Date') return true;

    const now = new Date();
    const candidatureDate = new Date(candidature.project.createdAt);

    switch (dateFilter) {
      case 'Today':
        return candidatureDate.toDateString() === now.toDateString();
      case 'This Week':
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        return candidatureDate >= weekStart;
      case 'This Month':
        return (
          candidatureDate.getMonth() === now.getMonth() &&
          candidatureDate.getFullYear() === now.getFullYear()
        );
      case 'This Year':
        return candidatureDate.getFullYear() === now.getFullYear();
      default:
        return true;
    }
  }

  viewDetails(applicationId: string): void {
    this.tabService.setActiveTab('my-candidatures');
    this.router.navigate(['application/detail', applicationId]);
  }

  getProgressColor(candidature: Candidature): string {
    // Approximate calculation of progression based on phase
    const progression = this.calculateProgression(candidature);

    if (progression < 33) return '#F97316'; // orange-500
    if (progression < 66) return '#3B82F6'; // blue-500
    return '#10B981'; // green-500
  }

  calculateProgression(candidature: Candidature): number {
    // determine progression based on current step phase
    if (!candidature.currentStep?.phaseId) return 10;

    const phaseId = candidature.currentStep.phaseId;
    const phaseName = typeof phaseId === 'object' ? phaseId?.name : null;

    switch (phaseName) {
      case 'Pre Financing Support':
        return 25;
      case 'Financing Support':
        return 50;
      case 'Post Financing Support':
        return 75;
      case 'Identification of the Beneficiaries':
        return 15;
      default:
        return 10;
    }
  }

  // Format the financial amount
  formatAmount(amount: number): string {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' XAF';
  }

  // Format the date
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-EN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  /**
   * Check if any filters are applied
   */
  get hasActiveFilters(): boolean {
    return (
      this.searchText.trim() !== '' ||
      this.selectedStatus !== 'All Statuses' ||
      this.selectedDate !== 'All Date'
    );
  }

  // Empty state configuration
  emptyStateConfig = {
    title: 'No applications found',
    description: "You don't have any applications yet. Apply to programs to get started.",
    illustration: 'assets/images/illustration/empty-state-illustration 1.svg',
    illustrationAlt: 'No applications illustration',
    button: {
      text: 'Browse Programs',
      icon: 'search',
      cssClass: 'bg-green-600 hover:bg-green-700',
    },
  };

  emptySearchConfig = {
    title: 'No candidatures found',
    description: 'Try adjusting your filters to see more results.',
    illustration: 'assets/images/empty-states/no-search-results.svg',
    illustrationAlt: 'No search results illustration',
  };

  /**
   * Handle empty state button click - navigate to open programs list
   */
  onEmptyStateButtonClick(): void {
    // Set the active tab to 'open-programs' before navigation
    this.tabService.setActiveTab('open-programs');
    // Navigate to the list of open programs where users can apply
    // Using the correct route for SME program list
    this.router.navigate(['/program/list']);
  }

  /**
   * Clear all filters
   */
  clearFilters(): void {
    this.searchText = '';
    this.selectedStatus = 'All Statuses';
    this.selectedDate = 'All Date';
    this.currentPage = 1;
    this.filterCandidatures();
  }

  // Pagination event handlers
  onPageChange(event: PaginationEvent): void {
    this.currentPage = event.page;
    this.paginationData.currentPage = event.page;
    this.paginationSubject.next({ currentPage: this.currentPage, itemsPerPage: this.itemsPerPage });
    this.updatePagination();
  }

  onItemsPerPageChange(event: PaginationEvent): void {
    this.itemsPerPage = event.itemsPerPage!;
    this.currentPage = 1; // Reset to first page
    this.paginationData.itemsPerPage = event.itemsPerPage!;
    this.paginationData.currentPage = 1;
    this.paginationSubject.next({ currentPage: this.currentPage, itemsPerPage: this.itemsPerPage });
    this.updatePagination();
  }

  private updatePagination(): void {
    // Build items-per-page options as tens up to the next multiple of 10
    const totalItems = this.totalItems;
    const dynamicOptions: number[] = [];
    const maxOption = totalItems > 0 ? Math.ceil(totalItems / 10) * 10 : 10;
    for (let n = 10; n <= maxOption; n += 10) {
      dynamicOptions.push(n);
    }
    // Ensure current itemsPerPage is present if valid
    if (this.itemsPerPage > 0 && !dynamicOptions.includes(this.itemsPerPage)) {
      dynamicOptions.push(this.itemsPerPage);
      dynamicOptions.sort((a, b) => a - b);
    }
    this.paginationData.itemsPerPageOptions = dynamicOptions;

    // Cap itemsPerPage to the max offered option
    const maxOffered = Math.max(...dynamicOptions);
    if (this.itemsPerPage > maxOffered) {
      this.itemsPerPage = maxOffered;
    }

    // Recalculate total pages based on current items per page
    this.totalPages = Math.ceil(totalItems / this.itemsPerPage);

    // Reset to first page if current page is beyond total pages
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = 1;
    }

    // Update pagination data
    this.paginationData.currentPage = this.currentPage;
    this.paginationData.totalPages = this.totalPages;
    this.paginationData.totalItems = this.totalItems;
    this.paginationData.itemsPerPage = this.itemsPerPage;
  }

  /**
   * Get active filters count
   */
  getActiveFiltersCount(): number {
    let count = 0;
    if (this.searchText.trim()) count++;
    if (this.selectedStatus !== 'All Statuses') count++;
    if (this.selectedDate !== 'All Date') count++;
    return count;
  }
}
