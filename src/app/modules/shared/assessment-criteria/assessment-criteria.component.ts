import { Component, forwardRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

// Import the modal component used for adding/editing a criterion
import {
  EvaluationCriterionFormComponent,
  AssessmentCriterion,
} from '../evaluation-criterion-form/evaluation-criterion-form.component';
import { OptionService } from 'app/core/option/option.service';
import { Option } from 'app/core/option/option.types';

@Component({
  selector: 'app-assessment-criteria',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule, // Ensure MatDialogModule is imported
  ],
  templateUrl: './assessment-criteria.component.html',
  styleUrls: ['./assessment-criteria.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AssessmentCriteriaComponent),
      multi: true,
    },
  ],
})
export class AssessmentCriteriaComponent implements ControlValueAccessor, OnInit {
  criteria: AssessmentCriterion[] = [];
  private allOptions: Option[] = []; // Store options to resolve labels by id

  // ControlValueAccessor required functions
  onChange: (value: AssessmentCriterion[]) => void = () => {};
  onTouched: () => void = () => {};

  constructor(
    private dialog: MatDialog,
    private optionService: OptionService // Service used to fetch labels for options
  ) {}

  ngOnInit(): void {
    this.loadOptions();
  }

  // Load options to display labels corresponding to option ids
  private loadOptions(): void {
    this.optionService.getOptions().subscribe((response) => {
      this.allOptions = [
        ...(response.optionsNotImportant || []),
        ...(response.optionsImportant || []),
      ];
    });
  }

  // --- ControlValueAccessor methods ---
  writeValue(value: AssessmentCriterion[]): void {
    this.criteria = value || [];
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  // --- Component logic (with modal) ---

  openAddModal(): void {
    const dialogRef = this.dialog.open(EvaluationCriterionFormComponent, {
      width: '700px',
      disableClose: true,
      data: {}, // No data for creation
    });

    dialogRef.afterClosed().subscribe((result: AssessmentCriterion) => {
      if (result) {
        this.criteria.push(result);
        this.onChange(this.criteria);
      }
    });
  }

  openEditModal(index: number): void {
    const dialogRef = this.dialog.open(EvaluationCriterionFormComponent, {
      width: '700px',
      disableClose: true,
      data: { criterion: this.criteria[index] }, // Pass the criterion to be edited
    });

    dialogRef.afterClosed().subscribe((result: AssessmentCriterion) => {
      if (result) {
        this.criteria[index] = result;
        this.onChange(this.criteria);
      }
    });
  }

  deleteCriterion(index: number): void {
    this.criteria.splice(index, 1);
    this.onChange(this.criteria);
  }

  // --- View helper functions ---

  getImportanceLabel(optionId: string): string {
    const option = this.allOptions.find((opt) => opt._id === optionId);
    return option ? option.label : '';
  }
}
