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
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { ExamService } from 'app/core/exam/exam.service';
import { ProgramService } from 'app/core/program/program.service';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from 'app/core/auth/auth.service';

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
        MatFormFieldModule,
        MatSelectModule,
    ],
    templateUrl: './initiate-assessment.component.html',
    styleUrls: ['./initiate-assessment.component.scss'],
})
export class InitiateAssessmentComponent {
    // Options for aim select
    aimOptions = [
        { value: 'Financing', label: 'Financing' },
        { value: 'Support', label: 'Support' },
    ];
    // Form declaration and control variables
    assessmentForm: FormGroup;
    hasCode: boolean | null = null;
    programInfo: any = null;
    codeError: string | null = null;
    submitError: string | null = null;
    validatingCode = false;
    submitting = false;

    // getter usagerId
    get currentUsagerId(): string {
        return this.authService.usagerId;
    }

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<InitiateAssessmentComponent>,
        private examService: ExamService,
        private programService: ProgramService,
        private router: Router,
        private authService: AuthService
    ) {
        this.initForm();
    }

    // Initialize form with default values and validators
    private initForm(): void {
        this.assessmentForm = this.fb.group({
            code: [''],
            aim: ['', Validators.required],
            programId: [''],
            amount: [0],
            usagerId: [''],
        });
    }

    // Handle code option selection and form validation
    onCodeOptionChange(hasCode: boolean): void {
        this.hasCode = hasCode;
        if (!hasCode) {
            this.assessmentForm.patchValue({
                code: '',
                programId: '',
                amount: 0,
            });
            this.programInfo = null;
            this.codeError = null;
            this.assessmentForm.get('aim')?.setValidators(Validators.required);
        } else {
            this.assessmentForm.get('aim')?.clearValidators();
        }
        this.assessmentForm.get('aim')?.updateValueAndValidity();
    }

    // Validate program code and fetch program details
    validateCode(): void {
        const code = this.assessmentForm.get('code')?.value;
        if (!code) return;

        this.validatingCode = true;
        this.codeError = null;

        this.programService
            .getProgramDetailsByCode(code)
            .pipe(finalize(() => (this.validatingCode = false)))
            .subscribe({
                next: (response) => {
                    this.programInfo = response;
                    // Sauvegarder l'ID du programme dès qu'on l'obtient
                    this.programService.setCurrentProgramId(response._id);
                    console.log(response._id);

                    // Update form with program info
                    this.assessmentForm.patchValue({
                        programId: response._id,
                        amount: response.amount,
                        aim: response.name || 'Financing', // Use program name as default aim
                    });
                },
                error: (error) => {
                    this.codeError =
                        'Code programme invalide. Veuillez vérifier et réessayer.';
                    this.programInfo = null;
                },
            });
    }

    // Handle form submission for both with and without code scenarios
    onSubmit(): void {
        if (this.assessmentForm.invalid || this.hasCode === null) return;

        this.submitting = true;
        this.submitError = null;

        // Prepare exam data according to API requirements
        const examData = this.hasCode
            ? {
                  usagerId: this.currentUsagerId, // Should come from auth service
                  aim: 'Financing',
                  amount: this.programInfo.amount,
                  projectId: this.programInfo._id,
              }
            : {
                  usagerId: this.currentUsagerId, // Should come from auth service
                  aim: this.assessmentForm.get('aim')?.value,
                  amount: 0,
              };

        // Submit exam data to API
        this.examService
            .createExam(examData)
            .pipe(finalize(() => (this.submitting = false)))
            .subscribe({
                next: (exam) => {
                    // Stocker l'examen dans le service partagé
                    this.examService.exam = exam;
                    this.dialogRef.close(true);
                    // Naviguer vers la page quiz
                    this.router.navigate(['/assessment/quiz', exam._id]);
                },
                error: (error) => {
                    console.error('Create exam error:', error);
                    this.submitError =
                        error.error?.message || 'An error occurred. Try Again.';
                },
            });
    }

    // Handle dialog cancellation
    onCancel(): void {
        this.dialogRef.close(false);
    }
}
