import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import {
    ReactiveFormsModule,
    FormBuilder,
    FormGroup,
    Validators,
} from '@angular/forms';
import { Subject, takeUntil, combineLatest } from 'rxjs';
import { AssessmentCriteria } from 'app/core/assessment-criteria/assessment-criteria.types';
import { AssessmentCriteriaService } from 'app/core/assessment-criteria/assessment-criteria.service';
import { OptionService } from 'app/core/option/option.service';
import { Option } from 'app/core/option/option.types';
import { MatDialog } from '@angular/material/dialog';
import { AddCriterieEvaluationFormComponent } from '../add-evaluation-critera-form/add-evaluation-critera-form.component';

@Component({
    selector: 'app-evaluation-critera',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatChipsModule,
        MatProgressSpinnerModule,
        MatSnackBarModule,
        MatFormFieldModule,
        MatInputModule,
        MatRadioModule,
        ReactiveFormsModule,
    ],
    templateUrl: './evaluation-critera.component.html',
    styleUrls: ['./evaluation-critera.component.scss'],
})
export class EvaluationCriteraComponent implements OnInit, OnDestroy {
    private destroy$ = new Subject<void>();

    criteria: AssessmentCriteria[] = [];
    loading = false;
    error: string | null = null;
    updating = false;
    editingCriteriaId: string | null = null;
    programId: string = '6849722d1a1a7f0006e21daa'; // Default hardcoded value
    programName = 'Access program';

    // Form for editing criteria
    editCriteriaForm: FormGroup;
    importantOptions: Option[] = [];
    allOptions: Option[] = [];

    constructor(
        private assessmentCriteriaService: AssessmentCriteriaService,
        private optionService: OptionService,
        private route: ActivatedRoute,
        private router: Router,
        private snackBar: MatSnackBar,
        private dialog: MatDialog,
        private fb: FormBuilder
    ) {
        this.editCriteriaForm = this.fb.group({
            description: ['', [Validators.required, Validators.minLength(10)]],
            optionId: ['', [Validators.required]],
        });
    }

    ngOnInit(): void {
        // Load criteria through service by calling initCriteriaLoading
        this.assessmentCriteriaService.loadCriteria(this.programId);

        // Load options for importance levels
        this.optionService.loadOptions();

        // Subscribe to service data
        this.subscribeToServiceData();

        // Subscribe to options
        this.subscribeToOptions();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
        this.assessmentCriteriaService.clearState();
    }

    openAddCriteriaDialog(): void {
        const dialogRef = this.dialog.open(AddCriterieEvaluationFormComponent, {
            width: '700px',
            data: { programId: this.programId },
        });

        dialogRef.afterClosed().subscribe((newCriteria) => {
            if (newCriteria) {
                this.loadCriteriaData();
            }
        });
    }

    private subscribeToServiceData(): void {
        this.assessmentCriteriaService.criteria$
            .pipe(takeUntil(this.destroy$))
            .subscribe((criteria) => {
                this.criteria = criteria;
            });

        this.assessmentCriteriaService.loading$
            .pipe(takeUntil(this.destroy$))
            .subscribe((loading) => {
                this.loading = loading;
            });

        this.assessmentCriteriaService.error$
            .pipe(takeUntil(this.destroy$))
            .subscribe((error) => {
                this.error = error;
                if (error) {
                    this.showErrorMessage(error);
                }
            });

        this.assessmentCriteriaService.updating$
            .pipe(takeUntil(this.destroy$))
            .subscribe((updating) => {
                this.updating = updating;
            });

        this.assessmentCriteriaService.editingCriteriaId$
            .pipe(takeUntil(this.destroy$))
            .subscribe((editingCriteriaId) => {
                this.editingCriteriaId = editingCriteriaId;
            });
    }

    private subscribeToOptions(): void {
        // Combine both important and not important options for complete list
        combineLatest([
            this.optionService.optionsImportant$,
            this.optionService.optionsNotImportant$,
        ])
            .pipe(takeUntil(this.destroy$))
            .subscribe(([importantOptions, notImportantOptions]) => {
                this.importantOptions = importantOptions || [];
            });
    }

    private loadCriteriaData(): void {
        this.assessmentCriteriaService.loadCriteria(this.programId);
    }

    /**
     * Check if a criteria is currently being edited
     * @param criteriaId - The ID of the criteria to check
     */
    isEditing(criteriaId: string): boolean {
        return this.editingCriteriaId === criteriaId;
    }

    /**
     * Start editing a criteria
     * @param criteria - The criteria to modify
     */
    modifyCriteria(criteria: AssessmentCriteria): void {
        // Set editing state
        this.assessmentCriteriaService.setEditingCriteriaId(criteria._id);

        // Populate form with current criteria data
        this.editCriteriaForm.patchValue({
            description: criteria.description,
            optionId: criteria.optionId._id,
        });
    }

    /**
     * Cancel editing a criteria
     */
    cancelEdit(): void {
        this.assessmentCriteriaService.setEditingCriteriaId(null);
        this.editCriteriaForm.reset();
    }

    /**
     * Delete a criteria
     * @param criteria - The criteria to delete
     */
    deleteCriteria(criteria: AssessmentCriteria): void {
        if (confirm('Are you sure you want to delete this criteria?')) {
            this.assessmentCriteriaService
                .deleteCriteria(this.programId, [
                    {
                        description: criteria.description,
                        optionId: criteria.optionId._id,
                    },
                ])
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        this.showSuccessMessage(
                            'Criteria deleted successfully'
                        );
                        this.loadCriteriaData(); // Reload data
                    },
                    error: (error) => {
                        this.showErrorMessage(error?.error?.message);
                    },
                });
        }
    }

    /**
     * Validate all criteria
     */
    validateAllCriteria(): void {
        this.assessmentCriteriaService
            .validateAllCriteria(this.programId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.showSuccessMessage(
                        'All criteria validated successfully'
                    );
                    this.loadCriteriaData(); // Reload data
                },
                error: (error) => {
                    this.showErrorMessage(error?.error?.message);
                },
            });
    }

    /**
     * Navigate back to dashboard
     */
    goToDashboard(): void {
        this.router.navigate(['/jury/home']);
    }

    /**
     * Get the importance level display text
     * @param criteria - The criteria object
     * @returns The importance level text
     */
    getImportanceLevel(criteria: AssessmentCriteria): string {
        return criteria.optionId?.isItImportant ? 'Important' : 'Important';
    }

    /**
     * Get the importance level color class
     * @param criteria - The criteria object
     * @returns The CSS class for the chip color
     */
    getImportanceLevelColor(criteria: AssessmentCriteria): string {
        return criteria.optionId?.isItImportant ? 'bg-red-500' : 'bg-green-500';
    }

    private showSuccessMessage(message: string): void {
        this.snackBar.open(message, 'Close', {
            duration: 3000,
            panelClass: ['success-snackbar'],
        });
    }

    private showErrorMessage(message: string): void {
        this.snackBar.open(message, 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar'],
        });
    }
}
