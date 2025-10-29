import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Route, Router, RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import { Program, ProgramSmeService } from 'app/core/program-sme/program-sme.service';
import { ProgramState, ProgramDetails } from 'app/core/program-sme/program-sme.types';
import { ApplicationListComponent } from '../application-list/application-list.component';
import { TabService } from 'app/core/tab/tab.service';
import { MatDialog } from '@angular/material/dialog';
import { ApplicationFormComponent } from '../application-form/application-form.component';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProfileCompletionGuardService } from 'app/core/guards/profile-completion-guard.service';
import { ProfileCompletionRequiredModalComponent } from 'app/modules/shared/profile-completion-required-modal/profile-completion-required-modal.component';
import { AuthService } from 'app/core/auth/auth.service';

import { MatSnackBarModule } from '@angular/material/snack-bar';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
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

@Component({
  selector: 'app-program-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    RouterModule,
    ApplicationListComponent,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    PageErrorComponent,
    ProgramCardComponent,
    PaginationComponent,
  ],
  templateUrl: './program-list.component.html',
  styles: [],
})
export class ProgramListComponent implements OnInit {
  // Existing properties
  activeTab: string = 'open-programs';
  searchQuery: string = '';
  selectedSector: string = 'All Activity Sector';
  programState$: Observable<ProgramState>;

  // New properties for filtering and pagination
  filteredPrograms: Program[] = [];
  paginatedPrograms: Program[] = [];
  allPrograms: Program[] = [];

  // Pagination properties
  currentPage: number = 1;
  itemsPerPage: number = 6;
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

  // Filter tracking
  applyFilter: boolean = false;

  // Date filter properties
  selectedDateFilter: string = 'all';
  dateFilterOptions = [
    { value: 'all', label: 'All dates' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This week' },
    { value: 'month', label: 'This month' },
    { value: 'year', label: 'This year' },
  ];

  // Store the last loaded program details for modal use
  private lastProgramDetails: ProgramDetails | null = null;

  // Error message for the main program list (displayed in template)
  public listErrorMessage: string | null = null;

  // Indicates if the list is currently reloading (for spinner display)
  public isReloading: boolean = false;

  // Program card configuration for SME
  programCardActions: ProgramCardActions = {
    showViewDetails: true,
    showEdit: false,
    showDelete: false,
    showApply: true,
  };

  constructor(
    private programService: ProgramSmeService,
    private router: Router,
    public tabService: TabService,
    private dialog: MatDialog, // Inject MatDialog for modal dialogs
    private errorHandlingService: ErrorHandlingService, // Centralized error handling
    private snackBar: MatSnackBar, // Snackbar for secondary errors
    private profileGuardService: ProfileCompletionGuardService,
    private authService: AuthService
  ) {
    this.programState$ = this.programService.programState$;
    // Subscribe to program details to keep the latest for modal
    this.programState$.subscribe((state) => {
      if (state.programs) {
        this.allPrograms = [...state.programs];
        this.applyFilters();
        // Stop spinner when programs are loaded
        this.isReloading = false;
      }
      if (state.programDetails) {
        this.lastProgramDetails = state.programDetails;
      }
      // Centralized error handling for the main list
      if (state.error) {
        const processed = this.errorHandlingService.processError(state.error);
        this.listErrorMessage = processed.message;
        // Stop spinner on error
        this.isReloading = false;
      } else {
        this.listErrorMessage = null;
      }
    });
    // Subscribe to tab changes
    this.tabService.activeTab$.subscribe((tab) => {
      this.activeTab = tab;
    });
  }

  ngOnInit(): void {
    // Fetch opened programs
    this.programService.getOpenPrograms();
  }

  // Search functionality
  onSearchChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  // Sector filter functionality
  onSectorFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  // Date filter functionality
  onDateFilterChange(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  // Filter programs by date range
  private filterByDate(programs: Program[], dateFilter: string): Program[] {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return programs.filter((program) => {
      const programDate = new Date(program.endDate);
      switch (dateFilter) {
        case 'today':
          const programToday = new Date(
            programDate.getFullYear(),
            programDate.getMonth(),
            programDate.getDate()
          );
          return programToday.getTime() === today.getTime();
        case 'week':
          const weekStart = new Date(today);
          weekStart.setDate(today.getDate() - today.getDay());
          return programDate >= weekStart && programDate <= now;
        case 'month':
          const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
          return programDate >= monthStart && programDate <= now;
        case 'year':
          const yearStart = new Date(now.getFullYear(), 0, 1);
          return programDate >= yearStart && programDate <= now;
        default:
          return true;
      }
    });
  }

  // Apply all filters
  applyFilters(): void {
    let filtered = [...this.allPrograms];

    // Check if any filter is active
    this.applyFilter =
      this.searchQuery.trim() !== '' ||
      this.selectedSector !== 'All Activity Sector' ||
      this.selectedDateFilter !== 'all';

    // Apply search filter
    if (this.searchQuery.trim()) {
      const searchTerm = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (program) =>
          program.name.toLowerCase().includes(searchTerm) ||
          program.description.toLowerCase().includes(searchTerm) ||
          program.acronym.toLowerCase().includes(searchTerm)
      );
    }

    // Apply sector filter
    if (this.selectedSector !== 'All Activity Sector') {
      filtered = filtered.filter((program) => program.activitySector === this.selectedSector);
    }

    // Apply date filter
    if (this.selectedDateFilter !== 'all') {
      filtered = this.filterByDate(filtered, this.selectedDateFilter);
    }

    this.filteredPrograms = filtered;
    this.updatePagination();
  }

  // Clear all filters
  clearFilters(): void {
    this.searchQuery = '';
    this.selectedSector = 'All Activity Sector';
    this.selectedDateFilter = 'all';
    this.currentPage = 1;
    this.applyFilters();
  }

  // Get active filters count
  getActiveFiltersCount(): number {
    let count = 0;
    if (this.searchQuery.trim()) count++;
    if (this.selectedSector !== 'All Activity Sector') count++;
    if (this.selectedDateFilter !== 'all') count++;
    return count;
  }

  // Pagination methods
  updatePagination(): void {
    // Build items-per-page options as tens up to the next multiple of 10
    const totalItems = this.filteredPrograms.length;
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

    // Recalculate total pages with possibly updated itemsPerPage
    this.totalPages = Math.ceil(totalItems / this.itemsPerPage);

    // Reset current page if beyond total pages
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = 1;
    }

    this.updatePaginatedPrograms();
  }

  updatePaginatedPrograms(): void {
    // Update pagination data
    this.paginationData.currentPage = this.currentPage;
    this.paginationData.totalPages = this.totalPages;
    this.paginationData.totalItems = this.filteredPrograms.length;
    this.paginationData.itemsPerPage = this.itemsPerPage;

    // Update paginated programs
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedPrograms = this.filteredPrograms.slice(startIndex, endIndex);
  }

  // Pagination navigation
  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePaginatedPrograms();
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePaginatedPrograms();
    }
  }

  // Pagination event handlers
  onPageChange(event: PaginationEvent): void {
    this.currentPage = event.page;
    this.paginationData.currentPage = event.page;
    this.updatePaginatedPrograms();
  }

  onItemsPerPageChange(event: PaginationEvent): void {
    this.itemsPerPage = event.itemsPerPage!;
    this.currentPage = 1; // Reset to first page
    this.paginationData.itemsPerPage = event.itemsPerPage!;
    this.paginationData.currentPage = 1;
    this.updatePagination();
  }

  // Legacy method (kept for backward compatibility if needed)
  goToPage(page: number): void {
    this.onPageChange({ page });
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPagesToShow = 5;

    if (this.totalPages <= maxPagesToShow) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      const half = Math.floor(maxPagesToShow / 2);
      let start = Math.max(1, this.currentPage - half);
      let end = Math.min(this.totalPages, start + maxPagesToShow - 1);

      if (end - start < maxPagesToShow - 1) {
        start = Math.max(1, end - maxPagesToShow + 1);
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }

    return pages;
  }

  // Existing methods
  goToProgramDetail(programId: string): void {
    this.router.navigate(['program/detail', programId]);
  }

  /**
   * Shows a snackbar with the given error message (for secondary errors)
   */
  private showErrorSnackBar(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 6000,
      panelClass: ['error-snackbar'],
    });
  }

  /**
   * Opens the application form modal for the selected program.
   * If the details for this program are already loaded, they are passed to the modal.
   * After closing, refreshes the list if a successful application was made.
   */
  openApplicationModal(program: Program): void {
    // Check if profile is complete for PME users with fresh data
    this.profileGuardService.isPMEProfileCompleteAsync().subscribe((isComplete) => {
      if (!isComplete) {
        this.showProfileCompletionRequiredModal('apply_program');
        return;
      }

      // Profile is complete, proceed with application
      this.proceedWithApplication(program);
    });
  }

  /**
   * Proceed with application after profile check
   */
  private proceedWithApplication(program: Program): void {
    try {
      let programDetailsToPass: ProgramDetails | null = null;
      // Check if we have program details for this specific program
      if (this.lastProgramDetails && this.lastProgramDetails.program._id === program.id) {
        programDetailsToPass = this.lastProgramDetails;
      }

      const dialogRef = this.dialog.open(ApplicationFormComponent, {
        width: '800px',
        maxHeight: '90vh',
        data: {
          program: program,
          programDetails: programDetailsToPass,
        },
      });

      dialogRef.afterClosed().subscribe((result) => {
        if (result === 'success') {
          // Refresh the program list after successful application
          this.programService.getOpenPrograms();
        }
      });
    } catch (error) {
      // Use the centralized error handler and show via snackbar
      const processed = this.errorHandlingService.processError(error);
      this.showErrorSnackBar(processed.message);
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  /**
   * Reloads the program list (used by the Try Again button on error)
   * Shows a spinner while loading
   */
  reloadPrograms(): void {
    this.isReloading = true;
    this.programService.getOpenPrograms();
  }

  // Program card event handlers for SME
  onProgramViewDetails(programId: string): void {
    // The program card emits _id, but we need to check if we should use id or _id

    if (!programId) {
      return;
    }
    this.goToProgramDetail(programId);
  }

  onProgramEdit(programId: string): void {
    // Not applicable for SME users
  }

  onProgramDelete(programId: string): void {
    // Not applicable for SME users
  }

  onProgramApply(programId: string): void {
    // Find the program and open application modal
    const program = this.allPrograms.find((p) => p._id === programId || p.id === programId);

    if (program) {
      this.openApplicationModal(program);
    } else {
    }
  }

  onProgramCustomAction(event: { action: string; programId: string }): void {
    // Handle custom actions if needed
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
}
