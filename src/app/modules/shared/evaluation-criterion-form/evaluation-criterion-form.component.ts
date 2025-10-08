import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// Services
import { OptionService } from 'app/core/option/option.service';

// Types
import { Option } from 'app/core/option/option.types';

// Interface for assessment criterion items
export interface AssessmentCriterion {
  _id?: string;
  title: string;
  description: string;
  optionId: string;
}

@Component({
  selector: 'app-evaluation-criterion-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatRadioModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './evaluation-criterion-form.component.html',
  styleUrls: ['./evaluation-criterion-form.component.scss'],
})
export class EvaluationCriterionFormComponent implements OnInit {
  criterionForm: FormGroup;
  allImportanceOptions: Option[] = [];
  isLoadingOptions = true;
  isEditMode = false;
  title: string;

  // Added state props referenced by template to avoid build errors
  // Even without API submissions, the template uses them for UI state
  isSubmitting = false;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<EvaluationCriterionFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { criterion?: AssessmentCriterion },
    private optionService: OptionService
  ) {
    this.isEditMode = !!data.criterion;
    this.title = this.isEditMode ? 'Edit evaluation criterion' : 'Add an evaluation criterion';

    this.criterionForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.maxLength(500)]],
      optionId: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadAllOptions();
    if (this.isEditMode) {
      this.criterionForm.patchValue(this.data.criterion);
    }
  }

  private loadAllOptions(): void {
    this.isLoadingOptions = true;
    this.optionService.getOptions().subscribe({
      next: (response) => {
        const notImportant = response.optionsNotImportant || [];
        const important = response.optionsImportant || [];
        this.allImportanceOptions = [...important];
        this.isLoadingOptions = false;
      },
      error: () => {
        this.isLoadingOptions = false;
        this.errorMessage = 'Failed to load importance levels.'; // Show an error if load fails
      },
    });
  }

  onSubmit(): void {
    if (this.criterionForm.invalid) {
      this.criterionForm.markAllAsTouched();
      return;
    }
    // No API call here; we return the form data to the parent component
    this.dialogRef.close(this.criterionForm.value);
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
