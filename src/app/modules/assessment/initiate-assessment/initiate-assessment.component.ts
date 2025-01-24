// initiate-assessment.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    FormBuilder,
    FormGroup,
    Validators,
    ReactiveFormsModule,
} from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { of, delay } from 'rxjs';
import { ExamService } from 'app/core/exam/exam.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-initiate-assessment',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatInputModule,
        MatProgressSpinnerModule,
        MatIconModule,
    ],
    templateUrl: './initiate-assessment.component.html',
    styleUrls: ['./initiate-assessment.component.scss'],
})
export class InitiateAssessmentComponent {
    assessmentForm: FormGroup;
    hasCode: boolean | null = null;
    programInfo: any = null;
    codeError: string | null = null;
    submitError: string | null = null;
    validatingCode = false;
    submitting = false;

    // Mock data pour simulation
    mockProgramData = {
        CODE123: {
            name: 'Youth and Women Entrepreneurship Empowerment program',
            institution: 'United Nations Development Program (PNUD)',
            objective: 'Empowering youth and women entrepreneurs',
            code: 'CODE123',
        },
    };

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<InitiateAssessmentComponent>,
        private examService: ExamService,
        private router: Router
    ) {
        this.initForm();
    }

    private initForm(): void {
        this.assessmentForm = this.fb.group({
            code: [''],
            objective: ['', Validators.required],
            program: [''],
            institution: [''],
            amount: [''],
        });
    }

    onCodeOptionChange(hasCode: boolean): void {
        this.hasCode = hasCode;
        if (!hasCode) {
            this.assessmentForm.patchValue({ code: '' });
            this.programInfo = null;
            this.codeError = null;
            // Add required validation for objective when no code
            this.assessmentForm
                .get('objective')
                ?.setValidators(Validators.required);
        } else {
            // Remove required validation for objective when using code
            this.assessmentForm.get('objective')?.clearValidators();
        }
        this.assessmentForm.get('objective')?.updateValueAndValidity();
    }

    validateCode(): void {
        const code = this.assessmentForm.get('code')?.value;
        if (!code) return;

        this.validatingCode = true;
        this.codeError = null;

        // API call simulation
        of(this.mockProgramData[code])
            .pipe(delay(800))
            .subscribe({
                next: (response) => {
                    if (response) {
                        this.programInfo = response;
                        // Pre-fill objective with program objective
                        this.assessmentForm.patchValue({
                            objective: response.objective,
                        });
                    } else {
                        this.codeError =
                            'Invalid program code. Please check and try again.';
                        this.programInfo = null;
                    }
                },
                error: () => {
                    this.codeError =
                        'An error occurred while validating the code.';
                    this.programInfo = null;
                },
                complete: () => {
                    this.validatingCode = false;
                },
            });
    }

    onSubmit(): void {
        const isValid = this.hasCode
            ? true
            : !this.assessmentForm.get('objective')?.hasError('required');
        if (!isValid || this.hasCode === null) return;

        this.submitting = true;
        this.submitError = null;

        const formData = this.assessmentForm.value;
        const examData =
            this.hasCode && this.programInfo
                ? {
                      code: this.programInfo.code,
                      objective: this.programInfo.objective,
                      amount: formData.amount,
                      institution: this.programInfo.institution,
                      program: this.programInfo.name,
                  }
                : {
                      code: null,
                      objective: formData.objective,
                      amount: null,
                      institution: null,
                      program: null,
                  };

        this.examService.createExam(examData).subscribe({
            next: () => {
                this.dialogRef.close(true);
                this.router.navigate(['/assessment/list']);
            },
            error: () => {
                this.submitError = 'An error occurred. Please try again.';
                this.submitting = false;
            },
        });
    }
    onCancel(): void {
        this.dialogRef.close(false);
    }
}
