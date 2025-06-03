import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { Observable, of, Subject, takeUntil } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { CandidateNeedsFormComponent } from '../candidate-needs-form/candidate-needs-form.component';
import { ImprintService } from 'app/core/imprint/imprint.service';
import {
    NeedsFormData,
    CreateNeedRequest,
    MaterialNeedItem,
    FinancialNeedItem,
} from '../../../core/needs/needs.types';

// Définition locale du type NeedsData basé sur les types existants
interface NeedsData {
    description: string;
    resourceType: 'material' | 'financial' | 'both';
    materialItems?: MaterialNeedItem[];
    financialItems?: FinancialNeedItem[];
}

interface Variable {
    id: string;
    name: string;
    value: number;
    isItImportant: boolean;
    status: 'added' | 'not-needed' | 'no-choice';
    needsData?: NeedsData;
}

interface Dimension {
    dimension: {
        id: string;
        name: string;
    };
    importantVariables: Variable[];
}

interface Imprint {
    imprint: {
        id: string;
        name: string;
    };
    dimensions: Dimension[];
    status: 'current' | 'completed' | 'pending' | 'incomplete';
}

interface ProgramData {
    program: {
        id: string;
        name: string;
    };
    imprints: Imprint[];
}

@Component({
    selector: 'app-candidate-needs-selection',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatCardModule,
        MatIconModule,
        MatChipsModule,
    ],
    templateUrl: './candidate-needs-selection.component.html',
})
export class CandidateNeedsSelectionComponent implements OnInit, OnDestroy {
    // ========================================
    // PROPERTIES
    // ========================================

    programData: ProgramData | null = null;
    selectedImprintIndex = 0;
    selectedImprint: Imprint | null = null;
    showHowItWorks = true;

    // State management properties
    loading = false;
    error: string | null = null;
    private destroy$ = new Subject<void>();

    // Static configuration
    private readonly PROGRAM_ID = '669519b09fe0fbcbcff9a469';
    private readonly USER_ID = '679917d59a6df9f8e491f65e';

    // ========================================
    // CONSTRUCTOR & LIFECYCLE
    // ========================================

    constructor(
        private dialog: MatDialog,
        private imprintService: ImprintService
    ) {}

    /**
     * Component initialization
     * Loads program data and subscribes to state changes
     */
    ngOnInit(): void {
        this.loadProgramData();
        this.subscribeToStateChanges();
    }

    /**
     * Component cleanup
     * Unsubscribes from all observables to prevent memory leaks
     */
    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    // ========================================
    // DATA LOADING & INITIALIZATION
    // ========================================

    /**
     * Loads program data from the service
     */
    private loadProgramData(): void {
        this.imprintService
            .getProgramImportantVariables(this.PROGRAM_ID, this.USER_ID)
            .pipe(takeUntil(this.destroy$))
            .subscribe();
    }

    /**
     * Subscribes to state changes from the service
     * Handles loading, error, and data states
     */
    private subscribeToStateChanges(): void {
        // Subscribe to loading state
        this.imprintService.programImportantVariablesLoading$
            .pipe(takeUntil(this.destroy$))
            .subscribe((loading) => {
                this.loading = loading;
            });

        // Subscribe to error state
        this.imprintService.programImportantVariablesError$
            .pipe(takeUntil(this.destroy$))
            .subscribe((error) => {
                this.error = error;
            });

        // Subscribe to data
        this.imprintService.programImportantVariables$
            .pipe(takeUntil(this.destroy$))
            .subscribe((response) => {
                if (response?.success && response?.data) {
                    this.programData = response.data;
                    this.initializeImprints();
                }
            });
    }

    /**
     * Initializes imprints with default status and sets up initial state
     */
    private initializeImprints(): void {
        if (!this.programData) return;

        // Initialize variables with default status
        this.programData.imprints.forEach((imprint) => {
            imprint.dimensions.forEach((dimension) => {
                dimension.importantVariables.forEach((variable) => {
                    if (!variable.status) {
                        variable.status = 'no-choice';
                    }
                });
            });
        });

        this.updateImprintStatuses();
        this.selectedImprint =
            this.programData.imprints[this.selectedImprintIndex];
    }

    // ========================================
    // IMPRINT NAVIGATION & STATUS MANAGEMENT
    // ========================================

    /**
     * Updates the status of all imprints based on completion and current selection
     */
    private updateImprintStatuses(): void {
        if (!this.programData) return;

        this.programData.imprints.forEach((imprint, index) => {
            const isComplete = this.isImprintComplete(imprint);

            if (index < this.selectedImprintIndex && isComplete) {
                imprint.status = 'completed';
            } else if (index < this.selectedImprintIndex && !isComplete) {
                imprint.status = 'incomplete';
            } else if (index === this.selectedImprintIndex) {
                imprint.status = 'current';
            } else {
                imprint.status = 'pending';
            }
        });
    }

    /**
     * Checks if an imprint is complete (all variables have been decided)
     * @param imprint - The imprint to check
     * @returns true if all variables have status other than 'no-choice'
     */
    private isImprintComplete(imprint: Imprint): boolean {
        return imprint.dimensions.every((dimension) =>
            dimension.importantVariables.every(
                (variable) => variable.status !== 'no-choice'
            )
        );
    }

    /**
     * Selects an imprint by index
     * @param index - Index of the imprint to select
     */
    selectImprint(index: number): void {
        if (!this.programData) return;

        this.selectedImprintIndex = index;
        this.updateImprintStatuses();
        this.selectedImprint = this.programData.imprints[index];
    }

    /**
     * Checks if navigation to next imprint is allowed
     * @returns true if current imprint is complete or if it's the last one
     */
    canNavigateToNext(): boolean {
        if (!this.selectedImprint) return false;
        return (
            this.isImprintComplete(this.selectedImprint) ||
            this.selectedImprintIndex ===
                (this.programData?.imprints.length ?? 0) - 1
        );
    }

    /**
     * Navigates to the next imprint
     */
    nextStep(): void {
        if (!this.programData || !this.canNavigateToNext()) return;

        if (this.selectedImprintIndex < this.programData.imprints.length - 1) {
            this.selectImprint(this.selectedImprintIndex + 1);
        }
    }

    /**
     * Navigates to the previous imprint
     */
    previousStep(): void {
        if (this.selectedImprintIndex > 0) {
            this.selectImprint(this.selectedImprintIndex - 1);
        }
    }

    /**
     * Gets the text for the next button based on current position
     * @returns 'Finish' for last imprint, 'Next' otherwise
     */
    getNextButtonText(): string {
        if (!this.programData) return 'Next';
        return this.selectedImprintIndex ===
            this.programData.imprints.length - 1
            ? 'Finish'
            : 'Next';
    }

    // ========================================
    // VARIABLE STATUS MANAGEMENT
    // ========================================

    /**
     * Updates a variable's status and opens form if needed
     * @param variable - The variable to update
     * @param status - The new status
     */
    updateVariableStatus(
        variable: Variable,
        status: 'added' | 'not-needed' | 'no-choice'
    ): void {
        variable.status = status;

        // Only open form when adding a need
        if (status === 'added') {
            this.openNeedsForm(variable);
        } else if (status === 'not-needed') {
            // Clear any existing needs data when marking as not needed
            variable.needsData = undefined;
        }

        // Update imprint statuses after variable change
        this.updateImprintStatuses();
    }

    /**
     * Opens the needs form dialog for a variable
     * @param variable - The variable to add needs for
     */
    private openNeedsForm(variable: Variable): void {
        const dialogRef = this.dialog.open(CandidateNeedsFormComponent, {
            width: '800px',
            maxWidth: '90vw',
            maxHeight: '90vh',
            data: {
                programProjectId: this.PROGRAM_ID, // Utilisé dans le formulaire
                variableId: variable.id,
                variableName: variable.name,
                imprintId: this.selectedImprint?.imprint.id, // Optionnel
                existingData: variable.needsData,
            },
            disableClose: true,
        });

        dialogRef.afterClosed().subscribe((result) => {
            if (result?.success) {
                // Le formulaire a été soumis avec succès
                variable.status = 'added';
                // Vous pourriez stocker les données du formulaire si nécessaire
                this.updateImprintStatuses();
                console.log(
                    'Need created successfully for variable:',
                    variable.name
                );
            } else {
                // Si le dialog a été annulé, revenir à no-choice
                variable.status = 'no-choice';
                this.updateImprintStatuses();
            }
        });
    }

    // ========================================
    // CSS CLASS GETTERS
    // ========================================

    /**
     * Gets CSS classes for imprint cards based on their status
     * @param imprint - The imprint to get classes for
     * @returns CSS class string
     */
    getImprintCardClass(imprint: Imprint): string {
        const baseClasses =
            'cursor-pointer transition-all duration-200 hover:shadow-md';

        switch (imprint.status) {
            case 'current':
                return `${baseClasses} border-2 border-blue-500 bg-blue-50`;
            case 'completed':
                return `${baseClasses} border-2 border-green-500 bg-green-50`;
            case 'incomplete':
                return `${baseClasses} border-2 border-orange-500 bg-orange-50`;
            case 'pending':
                return `${baseClasses} border-0 bg-white shadow-lg hover:bg-gray-50`;
            default:
                return `${baseClasses} border-0 bg-white shadow-lg`;
        }
    }

    /**
     * Gets CSS classes for imprint icons
     * @param imprint - The imprint to get icon classes for
     * @returns CSS class string
     */
    getImprintIconClass(imprint: Imprint): string {
        switch (imprint.status) {
            case 'completed':
                return 'text-green-500 bg-green-100';
            case 'incomplete':
                return 'text-orange-500 bg-orange-100';
            case 'current':
                return 'text-blue-500 bg-blue-100';
            default:
                return 'text-gray-500 bg-gray-100';
        }
    }

    /**
     * Gets CSS classes for variable cards based on their status
     * @param variable - The variable to get classes for
     * @returns CSS class string
     */
    getVariableCardClass(variable: Variable): string {
        switch (variable.status) {
            case 'added':
                return 'bg-green-50 border-green-200 shadow-sm';
            case 'not-needed':
                return 'bg-gray-50 border-gray-300';
            case 'no-choice':
                return 'bg-white border-gray-200 hover:border-blue-200';
            default:
                return 'bg-white border-gray-200';
        }
    }

    /**
     * Gets CSS classes for status indicator dots
     * @param status - The status to get indicator classes for
     * @returns CSS class string
     */
    getStatusIndicatorClass(status: string): string {
        switch (status) {
            case 'added':
                return 'bg-green-500';
            case 'not-needed':
                return 'bg-gray-500';
            case 'no-choice':
                return 'bg-blue-400';
            default:
                return 'bg-gray-400';
        }
    }

    /**
     * Gets CSS classes for the first button (No need/Remove)
     * @param variable - The variable to get button classes for
     * @returns CSS class string
     */
    getFirstButtonClass(variable: Variable): string {
        switch (variable.status) {
            case 'added':
                return 'border border-red-400 text-red-600 bg-white hover:bg-red-50';
            case 'not-needed':
                return 'border border-gray-400 text-white bg-gray-500 hover:bg-gray-600';
            case 'no-choice':
                return 'border border-gray-400 text-gray-600 bg-white hover:bg-gray-50';
            default:
                return 'border border-gray-400 text-gray-600 bg-white hover:bg-gray-50';
        }
    }

    /**
     * Gets CSS classes for the second button (Add need/Modify need)
     * @param variable - The variable to get button classes for
     * @returns CSS class string
     */
    getSecondButtonClass(variable: Variable): string {
        switch (variable.status) {
            case 'added':
                return 'text-white bg-blue-600 hover:bg-blue-700';
            case 'not-needed':
                return 'text-white bg-green-500 hover:bg-green-600';
            case 'no-choice':
                return 'text-white bg-green-500 hover:bg-green-600';
            default:
                return 'text-white bg-green-500 hover:bg-green-600';
        }
    }

    // ========================================
    // TEXT GETTERS
    // ========================================

    /**
     * Gets text for the first button based on variable status
     * @param variable - The variable to get button text for
     * @returns Button text string
     */
    getFirstButtonText(variable: Variable): string {
        switch (variable.status) {
            case 'added':
                return 'Remove';
            case 'not-needed':
                return 'Not needed';
            case 'no-choice':
                return 'No need';
            default:
                return 'No need';
        }
    }

    /**
     * Gets text for the second button based on variable status
     * @param variable - The variable to get button text for
     * @returns Button text string
     */
    getSecondButtonText(variable: Variable): string {
        switch (variable.status) {
            case 'added':
                return 'Modify need';
            case 'not-needed':
                return 'Add need';
            case 'no-choice':
                return 'Add need';
            default:
                return 'Add need';
        }
    }

    /**
     * Gets status text for display
     * @param status - The status to get text for
     * @returns Status text string
     */
    getStatusText(status: string): string {
        switch (status) {
            case 'added':
                return 'Added';
            case 'not-needed':
                return 'Not needed';
            case 'no-choice':
                return 'Pending';
            default:
                return 'Pending';
        }
    }

    /**
     * Gets CSS classes for status text
     * @param status - The status to get text classes for
     * @returns CSS class string
     */
    getStatusTextClass(status: string): string {
        switch (status) {
            case 'added':
                return 'text-green-700';
            case 'not-needed':
                return 'text-gray-600';
            case 'no-choice':
                return 'text-blue-600';
            default:
                return 'text-blue-600';
        }
    }

    // ========================================
    // PROGRESS TRACKING METHODS
    // ========================================

    /**
     * Gets the number of completed variables in the current imprint
     * @returns Number of variables that have been decided (not 'no-choice')
     */
    getCompletedVariablesCount(): number {
        if (!this.selectedImprint) return 0;

        return this.selectedImprint.dimensions.reduce((count, dimension) => {
            return (
                count +
                dimension.importantVariables.filter(
                    (variable) => variable.status !== 'no-choice'
                ).length
            );
        }, 0);
    }

    /**
     * Gets the total number of variables in the current imprint
     * @returns Total number of variables
     */
    getTotalVariablesCount(): number {
        if (!this.selectedImprint) return 0;

        return this.selectedImprint.dimensions.reduce((count, dimension) => {
            return count + dimension.importantVariables.length;
        }, 0);
    }

    /**
     * Gets the completion percentage for the current imprint
     * @returns Percentage of completed variables (0-100)
     */
    getProgressPercentage(): number {
        const total = this.getTotalVariablesCount();
        if (total === 0) return 0;

        const completed = this.getCompletedVariablesCount();
        return Math.round((completed / total) * 100);
    }

    // ========================================
    // UI INTERACTION METHODS
    // ========================================

    /**
     * Closes the "How it works" help section
     */
    closeHowItWorks(): void {
        this.showHowItWorks = false;
    }

    /**
     * Handles back navigation (to be implemented)
     */
    goBack(): void {
        // TODO: Implement navigation back to previous page
    }

    /**
     * Saves all selected needs
     */
    saveNeeds(): void {
        if (!this.programData) return;

        const selectedNeeds = this.programData.imprints.flatMap((imprint) =>
            imprint.dimensions.flatMap((dimension) =>
                dimension.importantVariables.filter(
                    (variable) => variable.status === 'added'
                )
            )
        );

        // TODO: Implement actual save logic
        console.log('Selected needs:', selectedNeeds);
    }
}
