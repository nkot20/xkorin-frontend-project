import { Component, Inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import {
    MatDialogRef,
    MatDialogModule,
    MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';

import { finalize } from 'rxjs/operators';
import { ProjetsService } from 'app/core/projects/project.service';
import { Router } from '@angular/router';
import { ExamService } from 'app/core/exam/exam.service';
import { AuthService } from 'app/core/auth/auth.service';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { ProjectFormComponent } from 'app/modules/shared/project-form/project-form.component';

// Enum for project creation states
enum ProjectCreationState {
    INITIAL = 'INITIAL',
    LOADING = 'LOADING',
    SUCCESS = 'SUCCESS',
    ERROR = 'ERROR',
}

// Interface for project creation error
interface ProjectCreationError {
    message: string;
    details?: string;
}

@Component({
    selector: 'app-create-project',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatSnackBarModule,
        MatProgressSpinnerModule,
        FormsModule,
        ProjectFormComponent,
    ],
    templateUrl: './create-project.component.html',
    styleUrls: ['./create-project.component.scss'],
})
export class CreateProjectComponent {
    @ViewChild(ProjectFormComponent)
    projectFormComponent!: ProjectFormComponent;

    // Project creation state management
    creationState: ProjectCreationState = ProjectCreationState.INITIAL;
    ProjectCreationState = ProjectCreationState;

    // Project and error tracking
    createdProject: any = null;
    creationError: ProjectCreationError | null = null;

    // Form validation state
    isFormValid: boolean = false;

    // getter usagerId
    get currentUsagerId(): string {
        return this.authService.usagerId;
    }

    constructor(
        private dialogRef: MatDialogRef<CreateProjectComponent>,
        private projectService: ProjetsService,
        private examService: ExamService,
        private snackBar: MatSnackBar,
        private authService: AuthService,
        @Inject(MAT_DIALOG_DATA) private data: { moduleId: string },
        private router: Router,
        private readonly _errorHandlingService: ErrorHandlingService
    ) {}

    // Handle form validity changes
    onFormValidityChange(isValid: boolean): void {
        this.isFormValid = isValid;
    }

    // Cancel project creation and close the dialog
    onCancel(): void {
        this.dialogRef.close();
    }

    // Submit project creation form
    onSubmit(): void {
        if (
            !this.projectFormComponent ||
            !this.projectFormComponent.isValid()
        ) {
            this.projectFormComponent?.markAllFieldsTouched();
            return;
        }

        // Reset state before submission
        this.creationState = ProjectCreationState.LOADING;
        this.createdProject = null;
        this.creationError = null;

        // Get project data from the form component
        const projectData = this.projectFormComponent.getFormData();

        // Submit project
        this.projectService
            .createProject(projectData, this.currentUsagerId)
            .pipe(finalize(() => {}))
            .subscribe({
                next: (response) => {
                    this.createdProject = response;

                    // create exam for project
                    this.createExamForProject(this.createdProject._id);
                },
                error: (error) => {
                    const processedError =
                        this._errorHandlingService.processError(error);
                    this.creationState = ProjectCreationState.ERROR;
                    this.creationError = {
                        message: processedError.message,
                    };
                    this.snackBar.open(processedError.message, 'Close', {
                        duration: 4000,
                        horizontalPosition: 'center',
                        verticalPosition: 'top',
                    });
                },
            });
    }

    // Create exam for project
    private createExamForProject(projectId: string): void {
        this.examService
            .createExam({
                projectId: projectId,
                usagerId: this.currentUsagerId,
            })
            .subscribe({
                next: (exam) => {
                    // clean localStorage
                    this.clearLocalStorage();

                    // save project and exam on the local storage
                    localStorage.setItem(
                        'currentProject',
                        JSON.stringify(this.createdProject)
                    );
                    localStorage.setItem(
                        'currentExam',
                        JSON.stringify(exam._id)
                    );

                    // Set success state after exam creation
                    setTimeout(() => {
                        this.creationState = ProjectCreationState.SUCCESS;
                    }, 500);
                },
                error: (error) => {
                    const processedError =
                        this._errorHandlingService.processError(error);
                    this.snackBar.open(processedError.message, 'Close', {
                        duration: 4000,
                        horizontalPosition: 'center',
                        verticalPosition: 'top',
                    });
                },
            });
    }

    // Handle post-creation actions
    handlePostCreationAction(action: 'evaluate_now' | 'evaluate_later') {
        this.creationState = ProjectCreationState.INITIAL;

        if (action === 'evaluate_now') {
            // Close the dialog
            this.dialogRef.close(this.createdProject);

            // The exam already exists, retrieve it from localStorage or via a service
            const currentExam = JSON.parse(
                localStorage.getItem('currentExam') || '{}'
            );

            if (currentExam) {
                // Navigate to project evaluation page with the existing exam
                this.router.navigate([
                    'project/details/assessment/quiz',
                    currentExam,
                ]);
            } else {
                // Fallback: fetch the exam for the project
                this.findAndStartExam(this.createdProject._id);
            }
        } else {
            // Close the dialog and return the created project
            this.dialogRef.close(this.createdProject);
        }
    }

    // Find and start the exam based on the project ID
    private findAndStartExam(projectId: string): void {
        this.projectService.getProjectAssessment(projectId).subscribe({
            next: (exam) => {
                localStorage.setItem(
                    'currentExam',
                    JSON.stringify(exam.examId)
                );
                this.router.navigate([
                    'project/details/assessment/quiz',
                    exam.examId,
                ]);
            },
            error: (error) => {
                const processedError =
                    this._errorHandlingService.processError(error);
                this.snackBar.open(processedError.message, 'Close', {
                    duration: 4000,
                    horizontalPosition: 'center',
                    verticalPosition: 'top',
                });
            },
        });
    }

    // Retry project creation
    retryCreation() {
        this.creationState = ProjectCreationState.INITIAL;
        this.creationError = null;
    }

    // clear localStorage
    private clearLocalStorage(): void {
        localStorage.removeItem('currentExam');
    }
}
