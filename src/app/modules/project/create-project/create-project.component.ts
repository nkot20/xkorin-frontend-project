import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatDialogRef, MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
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

interface ProjectDialogData {
  moduleId?: string;
  mode?: 'create' | 'edit';
  project?: any;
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
export class CreateProjectComponent implements OnInit {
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
  isEditMode: boolean = false;
  editProjectData: any = null;

  // getter usagerId
  get currentUsagerId(): string {
    return this.authService.usagerId;
  }

  // getter userOrganisationId
  get currentUserOrganisationId(): string {
    return this.authService.userOrganisationId;
  }

  constructor(
    private dialogRef: MatDialogRef<CreateProjectComponent>,
    private projectService: ProjetsService,
    private examService: ExamService,
    private snackBar: MatSnackBar,
    private authService: AuthService,
    @Inject(MAT_DIALOG_DATA) private data: ProjectDialogData | null,
    private router: Router,
    private readonly _errorHandlingService: ErrorHandlingService
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data?.project && this.data?.mode === 'edit';
    if (this.isEditMode) {
      this.editProjectData = this.data?.project;
    }
  }

  get headerTitle(): string {
    return this.isEditMode ? 'Edit project' : 'Project information';
  }

  get submitButtonLabel(): string {
    return this.isEditMode ? 'Save changes' : 'Create Project';
  }

  get submitButtonLoadingLabel(): string {
    return this.isEditMode ? 'Saving...' : 'Creating...';
  }

  get errorTitle(): string {
    return this.isEditMode ? 'Project update failed!' : 'Project creation failed!';
  }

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
    if (!this.projectFormComponent || !this.projectFormComponent.isValid()) {
      this.projectFormComponent?.markAllFieldsTouched();
      return;
    }

    // Reset state before submission
    this.creationState = ProjectCreationState.LOADING;
    this.createdProject = null;
    this.creationError = null;

    // Get project data from the form component
    const projectData = this.projectFormComponent.getFormData();

    if (this.isEditMode && this.editProjectData?._id) {
      this.updateExistingProject(projectData);
      return;
    }

    // Submit project
    this.projectService
      .createProject(projectData, this.currentUserOrganisationId)
      .pipe(finalize(() => {}))
      .subscribe({
        next: (response) => {
          this.createdProject = response.project;

          // create exam for project
          this.createExamForProject(this.createdProject._id);
        },
        error: (error) => {
          const processedError = this._errorHandlingService.processError(error);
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
        userOrganisationId: this.currentUserOrganisationId,
      })
      .subscribe({
        next: (response: any) => {
          // clean localStorage
          this.clearLocalStorage();

          // save project and exam on the local storage
          localStorage.setItem('currentProject', JSON.stringify(this.createdProject));
          localStorage.setItem('currentExam', JSON.stringify(response.exam._id));

          // Set success state after exam creation
          setTimeout(() => {
            this.creationState = ProjectCreationState.SUCCESS;
          }, 500);
        },
        error: (error) => {
          const processedError = this._errorHandlingService.processError(error);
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
      const currentExam = JSON.parse(localStorage.getItem('currentExam') || '{}');

      if (currentExam) {
        // Navigate to project evaluation page with the existing exam
        this.router.navigate(['project/details/assessment/quiz', currentExam]);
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
      next: (response: any) => {
        localStorage.setItem('currentExam', JSON.stringify(response.exam._id));
        this.router.navigate(['project/details/assessment/quiz', response.exam._id]);
      },
      error: (error) => {
        const processedError = this._errorHandlingService.processError(error);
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

  private updateExistingProject(projectData: any): void {
    this.creationState = ProjectCreationState.LOADING;
    this.projectService
      .updateProject(this.editProjectData._id, this.currentUserOrganisationId, projectData)
      .pipe(finalize(() => {}))
      .subscribe({
        next: (response) => {
          const updatedProject = response?.project || response;
          this.snackBar.open('Project updated successfully', 'Close', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
          this.dialogRef.close(updatedProject);
        },
        error: (error) => {
          const processedError = this._errorHandlingService.processError(error);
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
}
