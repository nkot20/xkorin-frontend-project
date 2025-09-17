import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-stakeholder-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './stakeholder-dialog.component.html',
})
export class StakeholderDialogComponent {
  form: FormGroup;
  disableRole: boolean;
  readonly roleOrder = ['coordinator', 'participant', 'evaluator', 'admin'];

  constructor(
    private _fb: FormBuilder,
    public dialogRef: MatDialogRef<StakeholderDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { title: string; stakeholder?: any }
  ) {
    this.disableRole = !!data.stakeholder && data.stakeholder.role === 'coordinator';
    this.form = this._fb.group({
      role: [
        { value: data.stakeholder?.role || null, disabled: this.disableRole },
        Validators.required,
      ],
      name: [data.stakeholder?.name || '', Validators.required],
      email: [data.stakeholder?.email || '', [Validators.required, Validators.email]],
      phone: [data.stakeholder?.phone || ''],
      company: [data.stakeholder?.company || ''],
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }
}
