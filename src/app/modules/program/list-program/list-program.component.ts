import {
  Component,
  OnInit,
  OnDestroy,
  ViewEncapsulation,
  ChangeDetectorRef,
  AfterViewInit,
} from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import {
  filter,
  map,
  Observable,
  Subject,
  take,
  takeUntil,
  tap,
  finalize,
  combineLatest,
  startWith,
} from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Store } from '@ngrx/store';
import {
  selectAllPrograms,
  selectProgramsError,
  selectProgramsLoading,
} from 'app/state/programs/program.selectors';
import { ProgramState } from 'app/state/programs/program.reducer';
import { loadPrograms } from 'app/state/programs/program.actions';
import { TranslocoModule } from '@ngneat/transloco';
import { AuthService } from 'app/core/auth/auth.service';
import { LayoutUpdateService } from 'app/core/layout/layout-update.service';
import {
  ProgramCardComponent,
  ProgramCardData,
  ProgramCardActions,
} from 'app/modules/shared/program-card/program-card.component';
import {
  PaginationComponent,
  PaginationData,
  PaginationEvent,
} from 'app/modules/shared/pagination';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { EmptyStateComponent, EmptyStateButton } from 'app/modules/shared/empty-state';
import { ErrorHandlingService, ErrorInfo } from 'app/core/error/error-handling.service';
import { ProfileCompletionGuardService } from 'app/core/guards/profile-completion-guard.service';
import { ProfileCompletionRequiredModalComponent } from 'app/modules/shared/profile-completion-required-modal/profile-completion-required-modal.component';

@Component({
  selector: 'list-program',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatMenuModule,
    MatTooltipModule,
    AsyncPipe,
    TranslocoModule,
    ProgramCardComponent,
    PaginationComponent,
    PageErrorComponent,
    EmptyStateComponent,
  ],
  templateUrl: './list-program.component.html',
  styleUrls: ['./list-program.component.scss'],
  encapsulation: ViewEncapsulation.None,
  styles: [
    `
      .bg-light-blue {
        background-color: #f8faff !important;
      }
    `,
  ],
})
export class ListProgramComponent implements OnInit, OnDestroy, AfterViewInit {
  displayedColumns: string[] = [
    'logo',
    'acronym',
    'objective',
    'coordinator',
    'participants',
    'amount',
    'status',
    'action',
  ];
  searchControl = new FormControl('');
  aimFilterControl = new FormControl('all');
  statusFilterControl = new FormControl('all');
  dateFilterControl = new FormControl('all');
  destroy$ = new Subject<void>();

  programs$: Observable<any[]>;
  filteredPrograms$: Observable<any[]>;
  paginatedPrograms$: Observable<any[]>;
  error$: Observable<any>;
  loading$: Observable<boolean>;
  isLoading: boolean = true;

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

  // Error handling
  errorInfo?: ErrorInfo;
  hasError = false;

  // Empty state configuration
  emptyStateButton: EmptyStateButton = {
    text: 'Create Program',
    icon: 'add',
    cssClass: 'bg-green-600 hover:bg-green-700',
  };

  // Filter options
  aimOptions = [
    { value: 'all', key: 'all-categories' },
    { value: 'Financing', key: 'financing' },
    { value: 'Training', key: 'training' },
    { value: 'Support', key: 'support' },
  ];

  statusOptions = [
    { value: 'all', key: 'all-status' },
    { value: 'Open', key: 'open' },
    { value: 'Not open', key: 'not-open' },
  ];

  dateFilterOptions = [
    { value: 'all', key: 'all-dates' },
    { value: 'today', key: 'today' },
    { value: 'week', key: 'this-week' },
    { value: 'month', key: 'this-month' },
    { value: 'year', key: 'this-year' },
  ];

  selectedAimLabel: string = 'all-categories';
  selectedStatusLabel: string = 'all-status';
  selectedDateLabel: string = 'all-dates';

  // Filter tracking
  applyFilter: boolean = false;

  // Expose Math functions for template
  Math = Math;

  // Program card configuration
  programCardActions: ProgramCardActions = {
    showViewDetails: true,
    showEdit: false,
    showDelete: false,
    showApply: false,
    filledViewDetails: true,
  };

  constructor(
    private readonly store: Store<ProgramState>,
    private readonly router: Router,
    private readonly dialog: MatDialog,
    private readonly authService: AuthService,
    private readonly cdr: ChangeDetectorRef,
    private readonly layoutUpdateService: LayoutUpdateService,
    private readonly errorHandlingService: ErrorHandlingService,
    private readonly profileGuardService: ProfileCompletionGuardService
  ) {}

  ngOnInit(): void {
    this.programs$ = this.store.select(selectAllPrograms);
    this.error$ = this.store.select(selectProgramsError);
    this.loading$ = this.store.select(selectProgramsLoading);

    // Setup filtered programs
    this.filteredPrograms$ = combineLatest([
      this.programs$,
      this.searchControl.valueChanges.pipe(startWith('')),
      this.aimFilterControl.valueChanges.pipe(startWith('all')),
      this.statusFilterControl.valueChanges.pipe(startWith('all')),
      this.dateFilterControl.valueChanges.pipe(startWith('all')),
    ]).pipe(
      map(([programs, searchTerm, aimFilter, statusFilter, dateFilter]) => {
        // Ensure programs is an array before filtering
        const programsArray = Array.isArray(programs) ? programs : [];
        const filteredPrograms = this.filterPrograms(
          programsArray,
          searchTerm,
          aimFilter,
          statusFilter,
          dateFilter
        );
        this.totalItems = filteredPrograms.length;
        this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);

        // Update pagination data
        this.updatePagination();
        // Trigger pagination update
        this.paginationSubject.next({
          currentPage: this.currentPage,
          itemsPerPage: this.itemsPerPage,
        });
        // Force detection after data changes
        this.cdr.detectChanges();
        return filteredPrograms;
      })
    );

    // Setup paginated programs with reactive pagination
    this.paginatedPrograms$ = combineLatest([
      this.filteredPrograms$,
      this.paginationSubject.pipe(startWith({ currentPage: 1, itemsPerPage: 6 })),
    ]).pipe(
      map(([programs, pagination]) => {
        const startIndex = (pagination.currentPage - 1) * pagination.itemsPerPage;
        const endIndex = startIndex + pagination.itemsPerPage;
        const paginated = programs.slice(startIndex, endIndex);

        return paginated;
      })
    );

    // Show loading indicator
    this.loading$.pipe(takeUntil(this.destroy$)).subscribe((loading) => {
      this.isLoading = loading;
      if (!loading) {
        // Force layout recalculation when loading completes
        setTimeout(() => {
          this.cdr.detectChanges();
          this.triggerLayoutUpdate();
        }, 100);
      }
    });

    // Handle errors using centralized error service
    this.error$.pipe(takeUntil(this.destroy$)).subscribe((error) => {
      if (error) {
        this.errorInfo = this.errorHandlingService.processError(error);
        this.hasError = true;
        this.isLoading = false;
      } else {
        this.hasError = false;
        this.errorInfo = undefined;
      }
    });

    // Listen to filter changes to update labels and reset pagination
    this.aimFilterControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      const option = this.aimOptions.find((opt) => opt.value === value);
      this.selectedAimLabel = option ? option.key : 'all-categories';
      this.currentPage = 1; // Reset to first page when filter changes
      this.updatePagination();
    });

    this.statusFilterControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      const option = this.statusOptions.find((opt) => opt.value === value);
      this.selectedStatusLabel = option ? option.key : 'all-status';
      this.currentPage = 1; // Reset to first page when filter changes
      this.updatePagination();
    });

    this.dateFilterControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe((value) => {
      const option = this.dateFilterOptions.find((opt) => opt.value === value);
      this.selectedDateLabel = option ? option.key : 'all-dates';
      this.currentPage = 1; // Reset to first page when filter changes
      this.updatePagination();
    });

    // Listen to search changes to reset pagination
    this.searchControl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.currentPage = 1; // Reset to first page when search changes
      this.updatePagination();
    });

    this.loadPrograms();

    // Initialize pagination data and trigger initial pagination
    this.updatePagination();
    this.paginationSubject.next({ currentPage: this.currentPage, itemsPerPage: this.itemsPerPage });
  }

  ngAfterViewInit(): void {
    // Force layout update after view initialization
    setTimeout(() => {
      this.triggerLayoutUpdate();
    }, 200);
  }

  private triggerLayoutUpdate(): void {
    // Use the layout service to trigger updates
    this.layoutUpdateService.forceLayoutRecalculation();
    this.cdr.detectChanges();
  }

  private loadPrograms(): void {
    this.store
      .select(selectProgramsLoading)
      .pipe(
        take(1),
        filter((loading) => !loading),
        tap(() => {
          this.store.dispatch(
            loadPrograms({ userOrganisationId: this.authService.userOrganisationId })
          );
        })
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  createProgram(): void {
    // Check if profile is complete for Institution users
    this.profileGuardService.isInstitutionProfileCompleteAsync().subscribe((isComplete) => {
      if (!isComplete) {
        this.showProfileCompletionRequiredModal('create_program');
        return;
      }

      // Profile is complete, proceed with program creation
      this.router.navigate(['/programs/create-programs']);
    });
  }

  viewParticipants(programId: string): void {
    this.router.navigate(['/programs/details', programId]);
  }

  /**
   * Show profile completion required modal
   */
  private showProfileCompletionRequiredModal(actionType: 'create_program'): void {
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

  private filterPrograms(
    programs: any[],
    searchTerm: string,
    aimFilter: string,
    statusFilter: string,
    dateFilter: string
  ): any[] {
    // Check if programs is not an array or is falsy
    if (!programs || !Array.isArray(programs)) return [];

    // Check if any filter is active
    this.applyFilter =
      searchTerm?.trim() !== '' ||
      aimFilter !== 'all' ||
      statusFilter !== 'all' ||
      dateFilter !== 'all';

    return programs.filter((program) => {
      // Search filter
      const matchesSearch =
        !searchTerm ||
        program.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        program.acronym?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        program.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        program.activitySector?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        program.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        program.description?.toLowerCase().includes(searchTerm.toLowerCase());

      // Category filter
      const matchesCategory = aimFilter === 'all' || program.category === aimFilter;

      // Status filter
      const matchesStatus = statusFilter === 'all' || program.status === statusFilter;

      // Date filter
      const matchesDate = dateFilter === 'all' || this.filterByDate(program, dateFilter);

      return matchesSearch && matchesCategory && matchesStatus && matchesDate;
    });
  }

  // Filter programs by date range
  private filterByDate(program: any, dateFilter: string): boolean {
    // Use createdAt as primary date, fallback to updatedAt if createdAt is not available
    const programDate = program.createdAt
      ? new Date(program.createdAt)
      : program.updatedAt
      ? new Date(program.updatedAt)
      : null;

    if (!programDate) return false;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (dateFilter) {
      case 'today':
        const programToday = new Date(
          programDate.getFullYear(),
          programDate.getMonth(),
          programDate.getDate()
        );
        return programToday.getTime() === today.getTime();

      case 'week':
        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 7);
        return programDate >= weekAgo && programDate <= today;

      case 'month':
        const monthAgo = new Date(today);
        monthAgo.setMonth(today.getMonth() - 1);
        return programDate >= monthAgo && programDate <= today;

      case 'year':
        const yearAgo = new Date(today);
        yearAgo.setFullYear(today.getFullYear() - 1);
        return programDate >= yearAgo && programDate <= today;

      default:
        return true;
    }
  }

  selectAimFilter(option: any): void {
    this.aimFilterControl.setValue(option.value);
  }

  selectStatusFilter(option: any): void {
    this.statusFilterControl.setValue(option.value);
  }

  selectDateFilter(option: any): void {
    this.dateFilterControl.setValue(option.value);
  }

  // Clear all filters
  clearFilters(): void {
    this.searchControl.setValue('');
    this.aimFilterControl.setValue('all');
    this.statusFilterControl.setValue('all');
    this.dateFilterControl.setValue('all');
    this.currentPage = 1;
    this.applyFilter = false;
  }

  // Get active filters count
  getActiveFiltersCount(): number {
    let count = 0;
    if (this.searchControl.value?.trim()) count++;
    if (this.aimFilterControl.value !== 'all') count++;
    if (this.statusFilterControl.value !== 'all') count++;
    if (this.dateFilterControl.value !== 'all') count++;
    return count;
  }

  // Edit program action
  editProgram(programId: string): void {
    this.router.navigate(['/programs/edit', programId]);
  }

  // Program card event handlers
  onProgramViewDetails(programId: string): void {
    this.viewParticipants(programId);
  }

  onProgramEdit(programId: string): void {
    this.editProgram(programId);
  }

  onProgramDelete(programId: string): void {
    // TODO: Implement delete functionality
  }

  onProgramApply(programId: string): void {
    // TODO: Implement apply functionality if needed
  }

  onProgramCustomAction(event: { action: string; programId: string }): void {
    // TODO: Implement custom actions if needed
  }

  // Error handling methods
  onErrorRetry(): void {
    this.hasError = false;
    this.errorInfo = undefined;
    this.loadPrograms();
  }

  // Empty state methods
  onEmptyStatePrimaryAction(): void {
    this.createProgram();
  }

  // Check if there are active filters
  hasActiveFilters(): boolean {
    return (
      this.searchControl.value !== '' ||
      this.aimFilterControl.value !== 'all' ||
      this.statusFilterControl.value !== 'all' ||
      this.dateFilterControl.value !== 'all'
    );
  }

  // Pagination methods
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

  // Legacy methods (kept for backward compatibility if needed)
  goToPage(page: number): void {
    this.onPageChange({ page });
  }

  goToPreviousPage(): void {
    if (this.currentPage > 1) {
      this.onPageChange({ page: this.currentPage - 1 });
    }
  }

  goToNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.onPageChange({ page: this.currentPage + 1 });
    }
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

    // Force change detection to update the view
    this.cdr.detectChanges();
  }

  // Generate page numbers for pagination display
  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;

    if (this.totalPages <= maxVisiblePages) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      const half = Math.floor(maxVisiblePages / 2);
      let start = Math.max(1, this.currentPage - half);
      let end = Math.min(this.totalPages, start + maxVisiblePages - 1);

      if (end - start + 1 < maxVisiblePages) {
        start = Math.max(1, end - maxVisiblePages + 1);
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }
    return pages;
  }
}
