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

// Interface for project creation response
interface ProjectCreationResponse {
  success: boolean;
  project: any;
  corporateProject: {
    _id: string;
    userOrganisationId: string[];
    projectId: string[];
    isOwner: boolean;
  };
  parentExam: {
    _id: string;
    userOrganisationId: string;
    projectId: string;
    parentExamId: string | null;
    audited: boolean;
    status: string;
  };
  userOrganisation: any;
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
  creationResponse: ProjectCreationResponse | null = null;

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
    this.creationResponse = null;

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
        next: (response: ProjectCreationResponse) => {
          // Store the complete response for later use
          this.creationResponse = response;
          this.createdProject = response.project;

          // Clear localStorage
          this.clearLocalStorage();

          // Save project data in localStorage
          localStorage.setItem('currentProject', JSON.stringify(this.createdProject));

          // Set success state - backend already created the parent exam
          setTimeout(() => {
            this.creationState = ProjectCreationState.SUCCESS;
          }, 500);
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

  // Handle post-creation actions
  handlePostCreationAction(action: 'evaluate_now' | 'evaluate_later') {
    if (action === 'evaluate_now') {
      // User wants to evaluate immediately - create individual exam
      this.createIndividualExamAndNavigate();
    } else {
      // User wants to evaluate later - just close the dialog
      this.creationState = ProjectCreationState.INITIAL;
      this.dialogRef.close(this.createdProject);
    }
  }

  /**
   * Create individual exam and navigate to assessment
   */
  private createIndividualExamAndNavigate(): void {
    if (!this.creationResponse) {
      this.snackBar.open('Missing project data. Please try again.', 'Close', {
        duration: 4000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
      });
      return;
    }

    const corporateProjectId = this.creationResponse.corporateProject._id;
    const parentExamId = this.creationResponse.parentExam._id;

    this.examService
      .createIndividualExam({
        corporateProjectId: corporateProjectId,
        parentExamId: parentExamId,
      })
      .subscribe({
        next: (examResponse: any) => {
          // Save the individual exam ID in localStorage
          localStorage.setItem('currentExam', JSON.stringify(examResponse.exam._id));

          // Close the dialog
          this.dialogRef.close(this.createdProject);

          // Navigate to assessment page
          this.router.navigate(['project/details/assessment/quiz', examResponse.exam._id]);
        },
        error: (error) => {
          const processedError = this._errorHandlingService.processError(error);
          this.snackBar.open(processedError.message, 'Close', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
          });

          // Close the dialog even on error so user can retry from project list
          this.dialogRef.close(this.createdProject);
        },
      });
  }

  // Retry project creation
  retryCreation() {
    this.creationState = ProjectCreationState.INITIAL;
    this.creationError = null;
  }

  // Clear localStorage
  private clearLocalStorage(): void {
    localStorage.removeItem('currentExam');
    localStorage.removeItem('currentProject');
  }

  /**
   * Update existing project
   */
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
