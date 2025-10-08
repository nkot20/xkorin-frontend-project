import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import {
    MatDialogRef,
    MAT_DIALOG_DATA,
    MatDialogModule,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AssessmentCriteriaService } from 'app/core/assessment-criteria/assessment-criteria.service';
import { OptionService } from 'app/core/option/option.service';
import { Option } from 'app/core/option/option.types';

@Component({
    selector: 'app-add-evaluation-critera-form',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatInputModule,
        MatSelectModule,
        MatProgressSpinnerModule,
        ReactiveFormsModule,
        MatIconModule,
        MatRadioModule,
    ],
    templateUrl: './add-evaluation-critera-form.component.html',
    styleUrls: ['./add-evaluation-critera-form.component.scss'],
})
export class AddCriterieEvaluationFormComponent implements OnInit {
    // Form group for criteria creation
    criteriaForm: FormGroup;

    // List of important options for dropdown
    importantOptions: Option[] = [];

    // Loading states
    isLoadingOptions = true;
    isCreating = false;

    // Error message handling
    errorMessage: string | null = null;

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<AddCriterieEvaluationFormComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { programId: string },
        private optionService: OptionService,
        private criteriaService: AssessmentCriteriaService,

        private snackBar: MatSnackBar
    ) {
        // Initialize form with validation
        this.criteriaForm = this.fb.group({
            optionId: ['', Validators.required],
            description: ['', [Validators.required, Validators.maxLength(500)]],
        });
    }

    ngOnInit(): void {
        this.loadImportantOptions();
        this.subscribeToCreationState();
    }

    // Load important options from OptionService
    private loadImportantOptions(): void {
        this.isLoadingOptions = true;
        this.optionService.getOptions().subscribe({
            next: (options) => {
                this.importantOptions = options.optionsImportant;
                this.isLoadingOptions = false;
            },
            error: () => {
                this.errorMessage = 'Failed to load options';
                this.isLoadingOptions = false;
            },
        });
    }

    getOptionsByPosition(position: string) {
        return this.importantOptions.filter(
            (option) =>
                option.position === position || option.position === position
        );
    }

    // Subscribe to creation state from service
    private subscribeToCreationState(): void {
        this.criteriaService.creating$.subscribe((isCreating) => {
            this.isCreating = isCreating;
            if (!isCreating) {
                this.criteriaForm.enable();
            } else {
                this.criteriaForm.disable();
            }
        });
    }

    // Handle form submission
    onSubmit(): void {
        if (this.criteriaForm.invalid) return;

        const formData = {
            optionId: this.criteriaForm.value.optionId,
            description: this.criteriaForm.value.description,
        };

        this.criteriaService
            .createCriteria(this.data.programId, formData)
            .subscribe({
                next: (response) => {
                    if (response.success) {
                        this.dialogRef.close(response.data?.criteria);
                        //  Show success message if criteria was created successfully

                        this.snackBar.open(
                            'Criteria created successfuly!',
                            'Close',
                            {
                                duration: 3000,
                            }
                        );
                    }
                },
                error: (error) => {
                    this.errorMessage = error?.error?.message;
                },
            });
    }

    // Close the modal dialog
    onCancel(): void {
        this.dialogRef.close();
    }
}
