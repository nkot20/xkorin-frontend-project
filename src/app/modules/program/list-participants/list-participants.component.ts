import { Component, OnInit, OnDestroy, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged, finalize, Observable, Subject, takeUntil } from 'rxjs';
import {
  ListParticipantsService,
  ParticipantsState,
  Participant,
} from './list-participants.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { EmptyStateComponent } from 'app/modules/shared/empty-state/empty-state.component';
import { ImprintService } from 'app/core/imprint/imprint.service';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
type ParticipantSection = 'project' | 'evaluation' | 'team';

@Component({
  selector: 'app-list-participants',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatTooltipModule,
    MatButtonModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    PageErrorComponent,
    EmptyStateComponent,
  ],
  templateUrl: './list-participants.component.html',
  styleUrls: ['./list-participants.component.scss'],
})
export class ListParticipantsComponent implements OnInit, OnDestroy {
  public state$: Observable<ParticipantsState>;
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  private searchSubject$ = new Subject<string>();
  private programId: string | null = null;
  private currentState: ParticipantsState | null = null;

  // participant/project detail
  selectedParticipant: Participant | null = null;
  isDrawerOpen: boolean = false;
  activeSection: ParticipantSection = 'project';
  @Output() onViewParticipant = new EventEmitter<any>();

  // Manage download certificate state
  isDownloadingBulk = false;
  downloadingProjectIds = new Set<string>(); // Stores the IDs of projects currently being downloaded

  constructor(
    private _listParticipantsService: ListParticipantsService,
    private _route: ActivatedRoute,
    private _snackBar: MatSnackBar,
    private _imprintService: ImprintService,
    private _errorHandlingService: ErrorHandlingService
  ) {
    this.state$ = this._listParticipantsService.state$;

    // Subscribe to state changes to keep currentState updated
    this.state$.pipe(takeUntil(this._unsubscribeAll)).subscribe((state) => {
      this.currentState = state;
    });
  }

  ngOnInit(): void {
    this.programId = this._route.snapshot.paramMap.get('_id');

    this._route.params.pipe(takeUntil(this._unsubscribeAll)).subscribe((params) => {
      if (params['programId']) {
        this.programId = params['programId'];
      }

      if (this.programId) {
        // Load participants with current phase and step (will be determined by service)
        this._listParticipantsService.loadParticipants(this.programId);
      }
    });

    // Setup debounced search
    this.searchSubject$
      .pipe(
        debounceTime(300), // Wait 300ms after user stops typing
        distinctUntilChanged(), // Only emit if value changed
        takeUntil(this._unsubscribeAll)
      )
      .subscribe((searchTerm: string) => {
        this._listParticipantsService.setSearchTerm(searchTerm);
      });
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  retryLoad(): void {
    if (this.programId) {
      this._listParticipantsService.retryLoad(this.programId);
    }
  }

  // ============================================================================
  // SEARCH IMPLEMENTATION
  // ============================================================================
  searchTerm: string = '';

  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm = target.value;
    this.searchSubject$.next(target.value);
  }

  highlightSearchTerm(text: string): string {
    if (!this.searchTerm || !text) {
      return text;
    }

    const regex = new RegExp(`(${this.searchTerm})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-200">$1</mark>');
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm = target.value;
    this._listParticipantsService.setSearchTerm(target.value);
  }

  resetFilters(): void {
    this.searchTerm = '';
    this._listParticipantsService.setSearchTerm('');
    this._listParticipantsService.setStatusFilter('');
    this._listParticipantsService.setPhaseFilter('');
    this._listParticipantsService.setStepFilter('');
    this._listParticipantsService.setEligibilityThreshold(100);
  }
  // ****************************************************************************
  onStatusChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this._listParticipantsService.setStatusFilter(target.value);
  }

  onPhaseChange(phaseId: string): void {
    this._listParticipantsService.setPhaseFilter(phaseId);
  }

  onStepChange(stepId: string): void {
    this._listParticipantsService.setStepFilter(stepId);
  }

  changePage(page: number): void {
    this._listParticipantsService.changePage(page);
  }

  toggleAllChecks(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    // Implementation for bulk selection
  }

  toggleParticipantCheck(participantId: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    // Implementation for individual selection
  }

  viewParticipant(participant: Participant): void {
    this.onViewParticipant.emit(participant);
  }

  editParticipant(participant: Participant): void {
    // Implementation for editing participant
  }

  deleteParticipant(participant: Participant): void {
    // Implementation for deleting participant
  }

  exportList(): void {
    // Implementation for exporting participant list
  }

  distributeResult(): void {
    // Implementation for distributing results
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'approved':
        return 'Approved';
      case 'rejected':
        return 'Rejected';
      case 'pending':
        return 'Pending';
      case 'in-progress':
        return 'In Progress';
      default:
        return 'Unknown';
    }
  }

  getPhaseStatusClass(phase: any): string {
    // Phase selected via filter (highest priority)
    if (this.currentState?.phaseFilter === phase._id) {
      return 'bg-blue-600 text-white shadow-md';
    }
    // Current phase as provided by the API (default)
    if (phase?.isCurrentPhase) {
      return 'bg-blue-100 text-blue-700 border-2 border-blue-300';
    }
    // Normal phase
    return 'bg-gray-100 text-gray-700 hover:bg-gray-200';
  }

  getStepStatusClass(step: any): string {
    // Step selected via filter (highest priority)
    if (this.currentState?.stepFilter === step._id) {
      return 'bg-green-600 text-white shadow-md';
    }
    // Current step as provided by the API (default)
    if (step?.isCurrentStep) {
      return 'bg-green-100 text-green-700 border-2 border-green-300';
    }
    // Normal step
    return 'bg-gray-100 text-gray-700 hover:bg-gray-200';
  }

  getCurrentPhaseSteps(): any[] {
    if (!this.currentState?.phases) {
      return [];
    }

    // Get the selected phase (either filtered or current)
    let selectedPhase = null;
    if (this.currentState.phaseFilter) {
      selectedPhase = this.currentState.phases.find(
        (p) => p._id === this.currentState?.phaseFilter
      );
    } else {
      selectedPhase = this.currentState.currentPhase;
    }

    return selectedPhase?.steps || [];
  }

  // Helper method for template
  getMinValue(a: number, b: number): number {
    return Math.min(a, b);
  }

  // Get approved participants count
  getApprovedCount(): number {
    return (this.currentState?.participants || []).filter((p) => p.status === 'approved').length;
  }

  // Get eligibility rate
  getEligibilityRate(): number {
    const participants = this.currentState?.participants || [];
    if (participants.length === 0) return 0;
    const approved = participants.filter((p) => p.status === 'approved').length;
    return Math.round((approved / participants.length) * 100);
  }

  // Get total participants count
  getTotalCount(): number {
    return this.currentState?.participants?.length || 0;
  }

  // Get current phase name for display
  getCurrentPhaseName(): string {
    return this.currentState?.currentPhase?.name || 'No Phase Selected';
  }

  // Get current step name for display
  getCurrentStepName(): string {
    return this.currentState?.currentStep?.name || 'No Step Selected';
  }

  // Get selected phase/step names (based on filters, not just current)
  getSelectedPhaseName(): string {
    if (!this.currentState?.phases) return 'Unknown Phase';

    // If a phase filter is set, use that phase
    if (this.currentState.phaseFilter) {
      const selectedPhase = this.currentState.phases.find(
        (p) => p._id === this.currentState?.phaseFilter
      );
      return selectedPhase?.name || 'Unknown Phase';
    }

    // Otherwise, use the current phase from API
    return this.currentState.currentPhase?.name || 'Unknown Phase';
  }

  getSelectedStepName(): string {
    if (!this.currentState?.phases) return 'Unknown Step';

    // If a step filter is set, find it in the selected phase
    if (this.currentState.stepFilter) {
      // First, get the selected phase
      const selectedPhase = this.currentState.phaseFilter
        ? this.currentState.phases.find((p) => p._id === this.currentState.phaseFilter)
        : this.currentState.currentPhase;

      if (selectedPhase?.steps) {
        const selectedStep = selectedPhase.steps.find(
          (s) => s._id === this.currentState?.stepFilter
        );
        return selectedStep?.name || 'Unknown Step';
      }
    }

    // Otherwise, use the current step from API
    return this.currentState.currentStep?.name || 'Unknown Step';
  }

  // Check if we have phases
  hasPhases(): boolean {
    return (this.currentState?.phases?.length || 0) > 0;
  }

  // Check if selected phase has steps
  hasSteps(): boolean {
    if (!this.currentState?.phases) return false;

    // Get the selected phase (either filtered or current)
    let selectedPhase = null;
    if (this.currentState.phaseFilter) {
      selectedPhase = this.currentState.phases.find(
        (p) => p._id === this.currentState?.phaseFilter
      );
    } else {
      selectedPhase = this.currentState.currentPhase;
    }

    return (selectedPhase?.steps?.length || 0) > 0;
  }

  // Check if we have any participants at all (global empty)
  hasAnyParticipants(): boolean {
    return (this.currentState?.participants?.length || 0) > 0;
  }

  // Check if we have filtered participants (filtered empty)
  hasFilteredParticipants(): boolean {
    return (this.currentState?.filteredParticipants?.length || 0) > 0;
  }

  // Filters visibility toggle
  showFilters: boolean = false;

  // Eligibility threshold is now managed by the service

  // Show eligibility info tooltip
  showEligibilityInfo: boolean = false;

  // Distribute result modal
  showDistributeResultModal: boolean = false;

  toggleFiltersVisibility(): void {
    this.showFilters = !this.showFilters;
  }

  // Check if eligibility threshold should be visible (only during "Candidature" step)
  isEligibilityThresholdVisible(): boolean {
    const currentStepName = this.getSelectedStepName().toLowerCase();
    return currentStepName.includes('candidature');
  }

  // Handle eligibility threshold change
  onEligibilityThresholdChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const threshold = parseInt(target.value, 10);
    this._listParticipantsService.setEligibilityThreshold(threshold);
  }

  // Get count of filtered candidates (already filtered by eligibility threshold in service)
  getEligibleCandidatesCount(): number {
    return this.currentState?.filteredParticipants?.length || 0;
  }

  // Check if distribute result button should be visible (only for candidature step)
  isDistributeResultVisible(): boolean {
    const currentStepName = this.getSelectedStepName().toLowerCase();
    return currentStepName.includes('candidature');
  }

  // Open distribute result modal
  openDistributeResultModal(): void {
    this.showDistributeResultModal = true;
  }

  // Close distribute result modal
  closeDistributeResultModal(): void {
    this.showDistributeResultModal = false;
  }

  // Confirm and distribute results
  confirmDistributeResult(): void {
    if (!this.programId || !this.currentState) {
      return;
    }

    const threshold = this.currentState.eligibilityThreshold;
    const eligibleCount = this.getEligibleCandidatesCount();

    // Call the API to process participants by threshold
    this._listParticipantsService.distributeResults(this.programId, threshold, true).subscribe({
      next: (response) => {
        this.closeDistributeResultModal();

        // Show success snackbar
        this._snackBar.open(
          `Results distributed successfully! ${eligibleCount} candidates will proceed to the next step.`,
          'Close',
          {
            duration: 5000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          }
        );

        // Optionally reload data to reflect changes
        this._listParticipantsService.loadParticipants(this.programId);
      },
      error: (error) => {
        // Error distributing results

        // Show error snackbar
        this._snackBar.open('Failed to distribute results. Please try again.', 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      },
    });
  }

  /**
   * Get the initial index score for a participant
   * @param participant - The participant object
   * @returns The initial index score followed by '/6080', status message, or 'N/A' if not available
   */
  getInitialIndex(participant: Participant): string {
    const index = participant.programProject?.initialIndex;
    const maxScore = 6080;

    // Check if index is null or undefined
    if (index === null || index === undefined) {
      return 'Pending evaluation';
    }

    // Check if index is an object with a score property
    if (typeof index === 'object' && 'score' in index) {
      const score = (index as any).score;
      if (typeof score === 'number') {
        return `${score.toFixed(2)} / ${maxScore}`;
      }
    }

    // Check if index is directly a number (legacy format)
    if (typeof index === 'number') {
      return `${index.toFixed(2)} / ${maxScore}`;
    }

    return 'N/A';
  }

  /**
   * Get CSS classes for the score display based on evaluation status
   * @param participant - The participant object
   * @returns CSS classes for styling
   */
  getScoreDisplayClass(participant: Participant): string {
    const index = participant.programProject?.initialIndex;

    // If no score yet, show as pending/warning state
    if (index === null || index === undefined) {
      return 'text-orange-600 italic';
    }

    // If valid score, show as normal
    return 'text-gray-700 font-bold';
  }

  // *********************************** Upload participants list ***********************************
  /**
   * Triggered when a file is selected for bulk import
   */
  onFileSelected(event: any): void {
    const file: File = event.target.files[0];

    if (!file) return;

    // Optional: basic extension check
    const allowedExtensions = ['.csv', '.xlsx', '.xls'];
    const fileName = file.name.toLowerCase();
    const isValid = allowedExtensions.some((ext) => fileName.endsWith(ext));

    if (!isValid) {
      this._snackBar.open('Invalid file format. Please upload CSV or Excel.', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar'],
      });
      return;
    }

    if (this.programId) {
      this._listParticipantsService.bulkImport(this.programId, file).subscribe({
        next: (response) => {
          this._snackBar.open('Participants imported successfully!', 'Close', {
            duration: 5000,
            panelClass: ['success-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
          // Reload the list to show new participants
          this._listParticipantsService.loadParticipants(this.programId);

          // Reset the input so the same file can be uploaded again if needed
          event.target.value = '';
        },
        error: (err) => {
          this._snackBar.open(err.message || 'Error during import', 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar'],
          });
          event.target.value = '';
        },
      });
    }
  }

  // Dowload all the certifcate of the program
  /**
   * Bulk Download Action (Header)
   */
  downloadAllCertificates(): void {
    if (!this.programId) return;

    this.isDownloadingBulk = true;

    this._imprintService
      .downloadAllProgramCertificates(this.programId)
      .pipe(finalize(() => (this.isDownloadingBulk = false)))
      .subscribe({
        next: (blob) => {
          this._imprintService.saveFile(blob, `All_Certificates_${this.programId}.zip`);
          this._snackBar.open('ZIP generated successfully', 'Close', { duration: 3000 });
        },
        error: async (error) => {
          // We use 'await' to wait for the Blob to be read and converted to JSON
          const processedError = await this._errorHandlingService.asyncProcessBlobError(error);

          this._snackBar.open(processedError.message, 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar'],
          });
        },
      });
  }

  /**
   * Individual Download Action (Table Row)
   */
  downloadProjectCertificate(projectId: string, title: string): void {
    if (!this.programId || this.downloadingProjectIds.has(projectId)) return;

    this.downloadingProjectIds.add(projectId);

    this._imprintService
      .downloadProjectCertificate(this.programId, projectId)
      .pipe(finalize(() => this.downloadingProjectIds.delete(projectId)))
      .subscribe({
        next: (blob) => {
          this._imprintService.saveFile(blob, `Certificate_${title}.pdf`);
        },

        error: async (error) => {
          // We use 'await' to wait for the Blob to be read and converted to JSON
          const processedError = await this._errorHandlingService.asyncProcessBlobError(error);

          this._snackBar.open(processedError.message, 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar'],
          });
        },
      });
  }
}
