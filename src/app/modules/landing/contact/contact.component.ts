// contact.component.ts
import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { Subject, takeUntil } from 'rxjs';

import { ContactService } from '../../../core/contact/contact.service';
import { ErrorInfo } from '../../../core/error/error-handling.service';

interface ContactFormState {
  loading: boolean;
  success: boolean;
  error: string | null;
}

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
})
export class ContactComponent implements OnDestroy {
  // Demo request form
  demoForm: FormGroup;
  state: ContactFormState = {
    loading: false,
    success: false,
    error: null,
  };

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private contactService: ContactService,
    private snackBar: MatSnackBar
  ) {
    this.demoForm = this.fb.group({
      fullName: ['', Validators.required],
      workEmail: ['', [Validators.required, Validators.email]],
      organization: ['', Validators.required],
      country: ['', Validators.required],
      measurementGoals: ['', Validators.required],
    });
  }

  // Handle demo form submission
  onDemoSubmit(): void {
    if (this.demoForm.valid && !this.state.loading) {
      this.state.loading = true;
      this.state.error = null;
      this.state.success = false;

      const formValue = this.demoForm.value;
      const payload = {
        fullName: formValue.fullName,
        workEmail: formValue.workEmail,
        organization: formValue.organization,
        country: formValue.country,
        measurementGoal: formValue.measurementGoals, // Map measurementGoals to measurementGoal
      };

      this.contactService
        .submitContactForm(payload)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.state.loading = false;
            this.state.success = true;
            this.showSuccessMessage(
              response.message || 'Your demo request has been submitted successfully!'
            );
            // Reset form after success
            this.demoForm.reset();
          },
          error: (error: ErrorInfo) => {
            this.state.loading = false;
            this.state.error = error.message;
            this.showErrorMessage(error.message);
          },
        });
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.demoForm.controls).forEach((key) => {
        this.demoForm.get(key)?.markAsTouched();
      });
    }
  }

  /**
   * Show success message
   */
  private showSuccessMessage(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 5000,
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

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
