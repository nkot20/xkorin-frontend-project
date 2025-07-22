import {
    Component,
    Inject,
    OnInit,
    OnDestroy,
    ViewChild,
    TemplateRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    FormBuilder,
    FormGroup,
    Validators,
    ReactiveFormsModule,
} from '@angular/forms';
import {
    MatDialogRef,
    MAT_DIALOG_DATA,
    MatDialog,
} from '@angular/material/dialog';
import { ProgramSmeService } from 'app/core/program-sme/program-sme.service';
import { Subject, takeUntil } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { ProjetsService } from 'app/core/projects/project.service';
import { Criterion } from 'app/core/eligibility-criteria/eligibility-criteria.types';
import {
    Program,
    ProgramDetails,
} from 'app/core/program-sme/program-sme.types';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApplicationPayload } from 'app/core/program-application/program-application.types';
import { AuthService } from 'app/core/auth/auth.service';
import { UserService } from 'app/core/user/user.service';
import { ProjectFormComponent } from 'app/modules/shared/project-form/project-form.component';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';

interface Project {
    _id: string;
    id?: string;
    title: string;
    name?: string;
    description: string;
    financingNeeds: number;
    // other project properties
}

@Component({
    selector: 'app-application-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatRadioModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        MatIconModule,
        MatSnackBarModule,
        ProjectFormComponent,
    ],
    templateUrl: './application-form.component.html',
    styleUrls: ['./application-form.component.scss'],
})
export class ApplicationFormComponent implements OnInit, OnDestroy {
    @ViewChild('successModal') successModalTemplate!: TemplateRef<any>;
    @ViewChild('errorModal') errorModalTemplate!: TemplateRef<any>;
    @ViewChild(ProjectFormComponent)
    projectFormComponent!: ProjectFormComponent;

    currentStep = 0;
    totalSteps = 2; // Total number of steps
    criteriaForm: FormGroup;
    projectSelectionForm: FormGroup; // Simplified form for project selection
    eligibilityCriteria: Criterion[] = [];
    userProjects: Project[] = [];
    isLoading = false;

    private destroy$ = new Subject<void>();
    isCreatingNewProject: boolean = false;
    isProjectFormValid: boolean = false;

    // Add stepper state management
    stepperStates: { [key: number]: 'pending' | 'active' | 'completed' } = {
        0: 'active',
        1: 'pending',
    };

    savedCriteriaFormValues: any = null;

    // Add this property to the component class
    eligibilityPercentage: number = 0;

    // application state
    submitting: boolean = false;
    applicationSuccess: boolean = false;
    applicationError: string | null = null;

    // Error states for different loading operations
    criteriaLoadingError: string | null = null;
    projectsLoadingError: string | null = null;

    successMessage: string | null = null;
    errorMessage: string | null = null;
    responseTime: string | null = null;

    // User data for pre-filling criteria
    userCompleteData: any = null;

    // getter usagerId
    get currentUsagerId(): string {
        return this.authService.usagerId;
    }
    // getter userId
    get currentUserId(): string {
        return this.authService.userId;
    }

    constructor(
        private fb: FormBuilder,
        private projectsService: ProjetsService,
        private programSmeService: ProgramSmeService,
        public dialogRef: MatDialogRef<ApplicationFormComponent>,
        private dialog: MatDialog,
        private snackBar: MatSnackBar,
        private authService: AuthService,
        private userService: UserService,
        private errorHandlingService: ErrorHandlingService,
        @Inject(MAT_DIALOG_DATA)
        public data: { program: Program; programDetails: ProgramDetails | null }
    ) {
        this.criteriaForm = this.fb.group({});
        this.initProjectSelectionForm();
    }

    private initProjectSelectionForm(): void {
        this.projectSelectionForm = this.fb.group({
            projectOption: ['existing', Validators.required],
            selectedProject: ['', Validators.required],
        });
    }

    ngOnInit(): void {
        // Reset application state when opening the form
        this.programSmeService.resetApplicationState();

        // Load user data for pre-filling
        this.loadUserData();

        // load criteria
        this.loadEligibilityCriteria();

        // Load user projects
        this.loadUserProjects();

        // Update validators based on project option
        this.projectSelectionForm
            .get('projectOption')
            ?.valueChanges.subscribe((value) => {
                this.onProjectOptionChange({ value });
            });

        // Subscribe to the service state to monitor changes
        this.programSmeService.programState$
            .pipe(takeUntil(this.destroy$))
            .subscribe((state) => {
                // update local proprieties
                this.submitting = state.applicationSubmitting;
                this.applicationSuccess = state.applicationSuccess;
                this.applicationError = state.applicationError;

                // Handle success - just set the data, don't open another modal
                if (state.applicationSuccess) {
                    this.eligibilityPercentage =
                        state.applicationResponse?.data
                            ?.eligibilityPercentage || 0;
                }

                if (state.applicationError) {
                    this.showErrorPopup(state.applicationError);
                }
                // update criteria
                if (state.eligibilityCriteria) {
                    this.eligibilityCriteria = state.eligibilityCriteria;
                    this.criteriaLoadingError = null; // Clear any previous error
                    this.buildDynamicForm();
                }

                // update loading state
                this.isLoading = state.criteriaLoading || state.detailsLoading;

                // Handle criteria loading errors
                if (state.error && state.criteriaLoading === false) {
                    const errorInfo = this.errorHandlingService.processError(
                        state.error
                    );
                    this.criteriaLoadingError = errorInfo.message;
                    this.showErrorPopup(state.error);
                }
            });
    }

    ngOnDestroy(): void {
        // Reset application state when component is destroyed
        this.programSmeService.resetApplicationState();

        this.destroy$.next();
        this.destroy$.complete();
    }

    resetForm(): void {
        // Reset application state in service
        this.programSmeService.resetApplicationState();

        // Reset both forms
        this.criteriaForm.reset();
        this.projectSelectionForm.reset();

        // Reset steps
        this.currentStep = 0;

        // Reset stepper states
        this.stepperStates = {
            0: 'active',
            1: 'pending',
        };

        // Reset any saved form values
        this.savedCriteriaFormValues = null;

        // Reset any loading/submitting states
        this.isLoading = false;
        this.submitting = false;

        // Reset any error/success messages
        this.errorMessage = null;
        this.successMessage = null;
        this.criteriaLoadingError = null;
        this.projectsLoadingError = null;

        // Reset local application state properties
        this.applicationSuccess = false;
        this.applicationError = null;
        this.eligibilityPercentage = 0;

        // Reset project creation state
        this.isCreatingNewProject = false;
        this.isProjectFormValid = false;

        // Reinitialize the project selection form with default values
        this.initProjectSelectionForm();
    }

    // Update closeDialog method
    closeDialog(): void {
        this.resetForm();
        this.dialogRef.close();
    }

    showErrorPopup(error: any): void {
        const errorInfo = this.errorHandlingService.processError(error);
        this.snackBar.open(errorInfo.message, 'Close', {
            duration: 7000,
            panelClass: ['error-snackbar'],
        });
    }

    loadUserData(): void {
        if (!this.currentUsagerId) {
            return;
        }

        this.userService
            .getMe(this.currentUserId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (userData) => {
                    this.userCompleteData = userData;
                },
                error: (error) => {
                    // Silently fail if user data can't be loaded
                    // The form will still work without pre-filling
                },
            });
    }

    loadEligibilityCriteria(): void {
        // Use _id if available, otherwise fallback to id (for backend inconsistency)
        const programId = this.data.program._id || this.data.program.id;
        if (!programId) {
            const errorMessage = 'Program ID not available';
            const errorInfo =
                this.errorHandlingService.processError(errorMessage);
            this.criteriaLoadingError = errorInfo.message;
            this.showErrorPopup(errorMessage);
            return;
        }

        // Clear any previous error
        this.criteriaLoadingError = null;

        // Use the service to retrieve eligibility criteria
        this.programSmeService.getEligibilityCriteria(
            programId,
            this.currentUsagerId
        );
    }

    loadUserProjects(): void {
        // Clear any previous error
        this.projectsLoadingError = null;

        // Use the existing project service to load projects
        this.projectsService.getUserProjects(this.currentUsagerId);

        // Subscribe to the service's observables
        this.projectsService.projects$
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (projects) => {
                    this.userProjects = projects;
                    this.projectsLoadingError = null; // Clear error on success
                },
                error: (error) => {
                    const errorInfo =
                        this.errorHandlingService.processError(error);
                    this.projectsLoadingError = errorInfo.message;
                    this.showErrorPopup(error);
                },
            });

        this.projectsService.loading$
            .pipe(takeUntil(this.destroy$))
            .subscribe((loading) => {
                // Additional update of project loading status
                if (loading) {
                    this.isLoading = true;
                }
            });
    }

    // Method to check if step 1 can be proceeded (criteria loaded successfully)
    canProceedFromStep1(): boolean {
        return (
            this.criteriaForm.valid &&
            !this.criteriaLoadingError &&
            this.eligibilityCriteria.length > 0
        );
    }

    /**
     * Map user data to criterion field name to get pre-filled value
     */
    private getPreFilledValue(criterion: Criterion): string {
        if (!this.userCompleteData) {
            return '';
        }

        // If backend already provided a pre-filled value, use it
        if (criterion.isPreFilled && criterion.userValue) {
            return criterion.userValue;
        }

        // Map common field names to user data structure
        const fieldMapping: { [key: string]: string } = {
            // User basic info
            name: this.userCompleteData.user?.name || '',
            email: this.userCompleteData.user?.email || '',
            gender: '', // Gender not in user data, keep empty

            // Company info
            "Nom de l'entreprise": this.userCompleteData.company?.name || '',

            // Profile info
            profil:
                this.userCompleteData.usager?.profil_id?.[0]?.en ||
                this.userCompleteData.usager?.profil_id?.[0]?.fr ||
                '',
        };

        // Return mapped value or empty string
        return fieldMapping[criterion.fieldName] || '';
    }

    /**
     * Get error message with English fallback
     */
    getErrorMessage(rule: any, fallbackMessage: string): string {
        // If error message exists and is in English (no French characters), use it
        if (
            rule.errorMessage &&
            !/[àâäéèêëîïôöùûüÿç]/i.test(rule.errorMessage)
        ) {
            return rule.errorMessage;
        }
        // Otherwise use English fallback
        return fallbackMessage;
    }

    buildDynamicForm(): void {
        // Reset the form
        this.criteriaForm = this.fb.group({});

        // Add fields dynamically
        this.eligibilityCriteria.forEach((criterion) => {
            // Determine the validators
            const validators = [];

            criterion.validationRules.forEach((rule) => {
                if (rule.type === 'REQUIRED') {
                    validators.push(Validators.required);
                } else if (rule.type === 'MIN') {
                    validators.push(Validators.min(Number(rule.values[0])));
                } else if (rule.type === 'MAX') {
                    validators.push(Validators.max(Number(rule.values[0])));
                } else if (rule.type === 'PATTERN') {
                    validators.push(Validators.pattern(rule.values[0]));
                }
            });

            // Get pre-filled value from user data or backend
            const preFilledValue = this.getPreFilledValue(criterion);

            // Add the field to the form with the pre-filled value if available
            this.criteriaForm.addControl(
                criterion.fieldName,
                this.fb.control(preFilledValue, validators)
            );
        });
    }

    onProjectOptionChange(event: any): void {
        // Handle both event object and direct value
        const value = event.value || event;
        this.isCreatingNewProject = value === 'new';

        // Update the form control value
        this.projectSelectionForm.get('projectOption')?.setValue(value);

        if (this.isCreatingNewProject) {
            // Reset the selected project
            this.projectSelectionForm.get('selectedProject')?.clearValidators();
            this.projectSelectionForm
                .get('selectedProject')
                ?.updateValueAndValidity();
            this.projectSelectionForm.get('selectedProject')?.setValue('');
        } else {
            // Enable existing project selection
            this.projectSelectionForm
                .get('selectedProject')
                ?.setValidators([Validators.required]);
            this.projectSelectionForm
                .get('selectedProject')
                ?.updateValueAndValidity();
        }
    }

    // Handle project form validity changes
    onProjectFormValidityChange(isValid: boolean): void {
        this.isProjectFormValid = isValid;
    }

    nextStep(): void {
        if (this.currentStep === 0) {
            if (this.canProceedFromStep1()) {
                this.savedCriteriaFormValues = { ...this.criteriaForm.value };
                this.stepperStates[0] = 'completed';
                this.stepperStates[1] = 'active';
                this.currentStep++;
            } else {
                Object.keys(this.criteriaForm.controls).forEach((key) => {
                    this.criteriaForm.get(key)?.markAsTouched();
                });

                // Show specific error if criteria failed to load
                if (this.criteriaLoadingError) {
                    this.showErrorPopup(this.criteriaLoadingError);
                }
            }
        } else if (this.currentStep === 1) {
            // Check form validity based on project option
            const isFormValid = this.isCreatingNewProject
                ? this.isProjectFormValid
                : this.projectSelectionForm.valid;

            if (isFormValid) {
                this.stepperStates[1] = 'completed';
                this.submitCandidature();
            } else {
                // Mark forms as touched
                if (this.isCreatingNewProject) {
                    this.projectFormComponent?.markAllFieldsTouched();
                } else {
                    Object.keys(this.projectSelectionForm.controls).forEach(
                        (key) => {
                            this.projectSelectionForm.get(key)?.markAsTouched();
                        }
                    );
                }
            }
        }
    }

    previousStep(): void {
        if (this.currentStep > 0) {
            this.stepperStates[this.currentStep] = 'pending';
            this.stepperStates[this.currentStep - 1] = 'active';
            this.currentStep--;

            if (this.currentStep === 0 && this.savedCriteriaFormValues) {
                Object.keys(this.savedCriteriaFormValues).forEach((key) => {
                    const control = this.criteriaForm.get(key);
                    if (control) {
                        control.setValue(this.savedCriteriaFormValues[key]);
                    }
                });
            }
        }
    }

    async submitCandidature(): Promise<void> {
        try {
            // Prepare the eligibility form data
            const formData: any = {};
            for (const key in this.criteriaForm.controls) {
                formData[key] = this.criteriaForm.get(key)?.value;
            }

            let projectId = '';
            let requestedAmount = 0;

            if (this.isCreatingNewProject) {
                // Create a new project using the reusable component
                projectId = await this.createNewProject();

                // Get the financing needs from the project form
                const projectData = this.projectFormComponent?.getFormData();
                requestedAmount = Number(projectData?.financingNeeds) || 0;
            } else {
                // Get project ID from selected project
                projectId =
                    this.projectSelectionForm.get('selectedProject')?.value;

                // For existing projects, get the financing needs from the project details
                const selectedProject = this.userProjects.find(
                    (p) => p._id === projectId
                );
                requestedAmount = Number(selectedProject?.financingNeeds) || 0;
            }

            // Validate project ID
            if (!projectId || projectId.trim() === '') {
                throw new Error('Project ID is required but not available');
            }

            // Validate program ID
            const programId = this.data.program._id || this.data.program.id;
            if (!programId) {
                throw new Error('Program ID is required but not available');
            }

            // Prepare the payload for the application
            const payload: ApplicationPayload = {
                projectId: projectId,
                formData: formData,
                requestedAmount: requestedAmount,
            };

            // Submit the application via the service
            this.programSmeService
                .submitApplication(programId, this.currentUsagerId, payload)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: (response) => {
                        // Application submitted successfully - the success state is handled by the service
                    },
                    error: (error) => {
                        this.showErrorPopup(error);
                    },
                });
        } catch (error) {
            // Handle errors that are not related to the HTTP request
            this.showErrorPopup(error);
        }
    }

    // Method to create a new project using the reusable component
    private createNewProject(): Promise<string> {
        if (!this.projectFormComponent) {
            return Promise.reject('Project form component not available');
        }

        if (!this.projectFormComponent.isValid()) {
            return Promise.reject('Project form is not valid');
        }

        const projectData = this.projectFormComponent.getFormData();

        if (!projectData) {
            return Promise.reject('Project data not available');
        }

        return new Promise<string>((resolve, reject) => {
            this.projectsService
                .createProject(projectData, this.currentUsagerId)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: (response) => {
                        if (response && (response._id || response.id)) {
                            const projectId = response._id || response.id;
                            resolve(projectId);
                        } else {
                            const errorMessage =
                                'Project ID not available in the response';
                            const errorInfo =
                                this.errorHandlingService.processError(
                                    errorMessage
                                );
                            reject(errorInfo.message);
                        }
                    },
                    error: (error) => {
                        const errorInfo =
                            this.errorHandlingService.processError(error);
                        reject(errorInfo.message);
                    },
                });
        });
    }

    // Method to check if a field is required
    isFieldRequired(fieldName: string): boolean {
        const criterion = this.eligibilityCriteria.find(
            (c) => c.fieldName === fieldName
        );
        return (
            criterion?.validationRules.some(
                (rule) => rule.type === 'REQUIRED'
            ) || false
        );
    }

    // Helper method to check if current step is the last step
    isLastStep(): boolean {
        return this.currentStep === this.totalSteps - 1;
    }

    // Helper method to check stepper state
    getStepperState(step: number): string {
        return this.stepperStates[step] || 'pending';
    }

    // Helper method to check if a step is completed
    isStepCompleted(step: number): boolean {
        return this.stepperStates[step] === 'completed';
    }
}
