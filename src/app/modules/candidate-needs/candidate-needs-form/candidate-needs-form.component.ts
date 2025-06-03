import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    FormsModule,
    ReactiveFormsModule,
    FormBuilder,
    FormGroup,
    FormArray,
    Validators,
} from '@angular/forms';
import {
    MatDialogModule,
    MatDialogRef,
    MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { Subject, takeUntil } from 'rxjs';

import { NeedsService } from '../../../core/needs/needs.service';
import {
    NeedsDialogData,
    NeedsFormData,
    PriceRange,
    CreateNeedRequest,
    MaterialNeedItem,
    FinancialNeedItem,
    NeedsState,
} from '../../../core/needs/needs.types';

@Component({
    selector: 'app-candidate-needs-form',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatInputModule,
        MatFormFieldModule,
        MatSelectModule,
        MatProgressSpinnerModule,
        MatSnackBarModule,
    ],
    templateUrl: './candidate-needs-form.component.html',
    styleUrls: ['./candidate-needs-form.component.scss'],
})
export class CandidateNeedsFormComponent implements OnInit, OnDestroy {
    needsForm: FormGroup;
    selectedResourceType: 'material' | 'financial' | 'both' | null = null;
    state: NeedsState = {
        loading: false,
        error: null,
        success: false,
        priceRanges: [],
        priceRangesLoading: false,
        priceRangesError: null,
    };

    private destroy$ = new Subject<void>();

    constructor(
        private fb: FormBuilder,
        private needsService: NeedsService,
        private snackBar: MatSnackBar,
        public dialogRef: MatDialogRef<CandidateNeedsFormComponent>,
        @Inject(MAT_DIALOG_DATA) public data: NeedsDialogData
    ) {
        this.needsForm = this.fb.group({
            description: ['', Validators.required],
            resourceType: [null],
            materialItems: this.fb.array([]),
            financialItems: this.fb.array([]),
        });
    }

    ngOnInit(): void {
        this.subscribeToState();
        this.loadPriceRanges();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    /**
     * Subscribe to service state changes
     */
    private subscribeToState(): void {
        this.needsService.state$
            .pipe(takeUntil(this.destroy$))
            .subscribe((state) => {
                this.state = state;

                // Handle success state
                if (state.success) {
                    this.showSuccessMessage();
                    this.dialogRef.close({ success: true });
                }

                // Handle error state
                if (state.error) {
                    this.showErrorMessage(state.error);
                }
            });
    }

    /**
     * Load price ranges from API
     */
    private loadPriceRanges(): void {
        this.needsService.getPriceRanges().subscribe({
            error: (error) => {},
        });
    }

    /**
     * Get form arrays
     */
    get materialItems(): FormArray {
        return this.needsForm.get('materialItems') as FormArray;
    }

    get financialItems(): FormArray {
        return this.needsForm.get('financialItems') as FormArray;
    }

    /**
     * Handle resource type change
     */
    onResourceTypeChange(type: 'material' | 'financial' | 'both'): void {
        this.selectedResourceType = type;
        this.needsForm.patchValue({ resourceType: type });

        // Clear and reinitialize arrays based on selection
        this.clearArrays();

        if (type === 'material') {
            this.addMaterialItem();
        } else if (type === 'financial') {
            this.addFinancialItem();
        } else if (type === 'both') {
            this.addMaterialItem();
            this.addFinancialItem();
        }
    }

    /**
     * Clear form arrays
     */
    private clearArrays(): void {
        while (this.materialItems.length !== 0) {
            this.materialItems.removeAt(0);
        }
        while (this.financialItems.length !== 0) {
            this.financialItems.removeAt(0);
        }
    }

    /**
     * Add material item to form array
     */
    addMaterialItem(): void {
        const materialGroup = this.fb.group({
            name: ['', Validators.required],
            quantity: [null, [Validators.required, Validators.min(1)]],
            priceRangeId: ['', Validators.required],
        });
        this.materialItems.push(materialGroup);
    }

    /**
     * Remove material item from form array
     */
    removeMaterialItem(index: number): void {
        if (this.materialItems.length > 1) {
            this.materialItems.removeAt(index);
        }
    }

    /**
     * Add financial item to form array
     */
    addFinancialItem(): void {
        const financialGroup = this.fb.group({
            description: ['', Validators.required],
            priceRangeId: ['', Validators.required],
        });
        this.financialItems.push(financialGroup);
    }

    /**
     * Remove financial item from form array
     */
    removeFinancialItem(index: number): void {
        if (this.financialItems.length > 1) {
            this.financialItems.removeAt(index);
        }
    }

    /**
     * Handle form cancellation
     */
    onCancel(): void {
        this.needsService.resetState();
        this.dialogRef.close();
    }

    /**
     * Handle form save
     */
    onSave(): void {
        if (this.needsForm.valid && this.selectedResourceType) {
            const formValue = this.needsForm.value;
            const request: CreateNeedRequest = {
                programProjectId: this.data.programProjectId,
                variableId: this.data.variableId,
                description: formValue.description,
                resourceType: this.selectedResourceType,
            };

            // Add imprintId if provided
            if (this.data.imprintId) {
                request.imprintId = this.data.imprintId;
            }

            // Add material items if applicable
            if (
                this.selectedResourceType === 'material' ||
                this.selectedResourceType === 'both'
            ) {
                request.materialItems = formValue.materialItems.map(
                    (item: any): MaterialNeedItem => ({
                        name: item.name,
                        quantity: item.quantity,
                        priceRangeId: item.priceRangeId,
                    })
                );
            }

            // Add financial items if applicable
            if (
                this.selectedResourceType === 'financial' ||
                this.selectedResourceType === 'both'
            ) {
                request.financialItems = formValue.financialItems.map(
                    (item: any): FinancialNeedItem => ({
                        description: item.description,
                        priceRangeId: item.priceRangeId,
                    })
                );
            }

            // Submit the request
            this.needsService.createNeed(request).subscribe({
                error: (error) => {
                    console.error('Failed to create need:', error);
                },
            });
        } else {
            this.showErrorMessage('Please fill in all required fields');
        }
    }

    /**
     * Get resource type button CSS classes
     */
    getResourceTypeButtonClass(type: string): string {
        const baseClass =
            'px-4 py-3 text-sm font-medium rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2';

        if (this.selectedResourceType === type) {
            return `${baseClass} bg-blue-600 border-blue-600 text-white shadow-md`;
        }
        return `${baseClass} bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400`;
    }

    /**
     * Get formatted price range for display
     */
    getFormattedPriceRange(
        priceRange: PriceRange,
        currency: 'USD' | 'FCFA' = 'USD'
    ): string {
        return this.needsService.getFormattedPriceRange(priceRange, currency);
    }

    /**
     * Check if form is valid and can be submitted
     */
    get canSubmit(): boolean {
        return (
            this.needsForm.valid &&
            this.selectedResourceType !== null &&
            !this.state.loading
        );
    }

    /**
     * Show success message
     */
    private showSuccessMessage(): void {
        this.snackBar.open('Need created successfully!', 'Close', {
            duration: 3000,
            panelClass: ['success-snackbar'],
        });
    }

    /**
     * Show error message
     */
    private showErrorMessage(message: string): void {
        this.snackBar.open(message, 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar'],
        });
    }
}
