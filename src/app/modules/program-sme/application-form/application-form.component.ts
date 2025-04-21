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
    FormArray,
} from '@angular/forms';
import {
    MatDialogRef,
    MAT_DIALOG_DATA,
    MatDialog,
} from '@angular/material/dialog';
import { Program } from 'app/core/program/program.types';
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
    ApplicationPayload,
    ProgramDetails,
} from 'app/core/program-sme/program-sme.types';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

interface Project {
    id: string;
    name: string;
    description: string;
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
    ],
    templateUrl: './application-form.component.html',
    styleUrls: ['./application-form.component.scss'],
})
export class ApplicationFormComponent implements OnInit, OnDestroy {
    @ViewChild('successModal') successModalTemplate!: TemplateRef<any>;
    @ViewChild('errorModal') errorModalTemplate!: TemplateRef<any>;
    currentStep = 0;
    totalSteps = 2; // Total number of steps
    criteriaForm: FormGroup;
    projectForm: FormGroup;
    eligibilityCriteria: Criterion[] = [];
    userProjects: Project[] = [];
    isLoading = false;
    userId = '67e51550f7e8a27498ef0cef';
    // activitySectors: string[] = [
    //     'Technology',
    //     'Healthcare',
    //     'Finance',
    //     'Education',
    //     'Manufacturing',
    //     'Retail',
    //     'Energy',
    //     'Transportation',
    //     'Agriculture',
    //     'Other',
    // ];
    activitySectors = [
        {
            id: '60d1b3f4b45e8b2f28b3d7f1',
            name: 'Agriculture et agroalimentaire',
        },
        { id: '60d1b3f4b45e8b2f28b3d7f2', name: 'Technologie' },
        { id: '60d1b3f4b45e8b2f28b3d7f3', name: 'Santé et bien-être' },
        { id: '60d1b3f4b45e8b2f28b3d7f4', name: 'Énergie et environnement' },
        { id: '60d1b3f4b45e8b2f28b3d7f5', name: 'Transport et logistique' },
        { id: '60d1b3f4b45e8b2f28b3d7f6', name: 'Éducation et formation' },
        { id: '60d1b3f4b45e8b2f28b3d7f7', name: 'Construction et immobilier' },
        { id: '60d1b3f4b45e8b2f28b3d7f8', name: 'Tourisme et loisirs' },
        { id: '60d1b3f4b45e8b2f28b3d7f9', name: 'Commerce et distribution' },
        { id: '60d1b3f4b45e8b2f28b3d7fa', name: 'Services aux entreprises' },
        { id: '60d1b3f4b45e8b2f28b3d7fb', name: 'Autre' },
    ];

    private destroy$ = new Subject<void>();
    isCreatingNewProject: boolean = false;

    savedCriteriaFormValues: any = null;

    // application state
    submitting: boolean = false;
    applicationSuccess: boolean = false;
    applicationError: string | null = null;

    successMessage: string | null = null;
    errorMessage: string | null = null;
    responseTime: string | null = null;

    constructor(
        private fb: FormBuilder,
        private projectsService: ProjetsService,
        private programSmeService: ProgramSmeService,
        public dialogRef: MatDialogRef<ApplicationFormComponent>,
        private dialog: MatDialog,
        private snackBar: MatSnackBar,
        @Inject(MAT_DIALOG_DATA)
        public data: { program: Program; programDetails: ProgramDetails | null }
    ) {
        this.criteriaForm = this.fb.group({});
        this.initProjectForm();
    }

    private initProjectForm(): void {
        this.projectForm = this.fb.group({
            projectOption: ['existing', Validators.required],
            selectedProject: ['', Validators.required],

            title: [''],
            description: [''],
            activitySector: [''],

            location: this.fb.group({
                cities: this.fb.array([this.fb.control('')]),
                departments: this.fb.array([this.fb.control('')]),
                regions: this.fb.array([this.fb.control('')]),
                countries: this.fb.array([this.fb.control('')]),
                installationSites: this.fb.array([this.fb.control('')]),
            }),

            marketAvailability: this.fb.group({
                local: [false],
                departmental: [false],
                regional: [false],
                national: [false],
                international: [false],
            }),

            hasBusinessPlan: [false],
            financingNeeds: [null],
        });

        // this.criteriaForm = this.fb.group({});
        // this.initProjectForm();

        // // Add listener for dialog closing
        // this.dialogRef.backdropClick().subscribe(() => {
        //     this.resetForm();
        // });
    }

    ngOnInit(): void {
        // load criteria
        this.loadEligibilityCriteria();

        // Load user projects
        this.loadUserProjects();

        // Update validators based on project option
        this.projectForm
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

                // Gérer les popups
                if (state.applicationSuccess) {
                    this.showSuccessModal(state.applicationResponse);
                }

                if (state.applicationError) {
                    this.showErrorModal(state.applicationError);
                }
                // update criteria
                if (state.eligibilityCriteria) {
                    this.eligibilityCriteria = state.eligibilityCriteria;
                    this.buildDynamicForm();
                }

                // update loading state
                this.isLoading = state.criteriaLoading || state.detailsLoading;

                // Handle errors
                if (state.error) {
                    state.error || 'error';
                }
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    resetForm(): void {
        // Reset both forms
        this.criteriaForm.reset();
        this.projectForm.reset();

        // Reset steps
        this.currentStep = 0;

        // Reset any saved form values
        this.savedCriteriaFormValues = null;

        // Reset any loading/submitting states
        this.isLoading = false;
        this.submitting = false;

        // Reset any error/success messages
        this.errorMessage = null;
        this.successMessage = null;

        // Reinitialize the project form with default values
        this.initProjectForm();
    }

    // Update closeDialog method
    closeDialog(): void {
        this.resetForm();
        this.dialogRef.close();
    }

    showSuccessModal(response: any): void {
        // Extract messages from the response
        this.successMessage =
            response.message ||
            'Your application has been successfully submitted.';
        this.responseTime = response.responseTime || null;

        const dialogRef = this.dialog.open(this.successModalTemplate, {
            width: '400px',
            disableClose: true,
        });

        dialogRef.afterClosed().subscribe(() => {
            // First reset the form
            this.resetForm();

            // Then close the main dialog with success info
            this.dialogRef.close({
                success: true,
                applicationId: response.id || response._id,
                message:
                    response.message ||
                    'Your application has been successfully submitted.',
            });
        });
    }

    showErrorModal(error: string): void {
        this.errorMessage =
            error || 'An error occurred while submitting your application.';

        const dialogRef = this.dialog.open(this.errorModalTemplate, {
            width: '400px',
            disableClose: false,
        });

        dialogRef.afterClosed().subscribe((retry) => {
            if (retry === true) {
                // User clicked "Retry"
                // Reset the submitting state so they can try again
                this.submitting = false;
            } else if (retry === false) {
                // User clicked "Cancel" - close both modals
                this.dialogRef.close();
            }
        });
    }

    // showSuccessPopup(response: any): void {
    //     this.snackBar.open('Application submitted successfully!', 'Close', {
    //         duration: 5000,
    //         panelClass: ['success-snackbar'],
    //     });

    //     // Fermer le dialogue avec les données de réponse après un court délai
    //     setTimeout(() => {
    //         this.dialogRef.close({
    //             success: true,
    //             applicationId: response.id || response._id,
    //             message:
    //                 response.message || 'Application submitted successfully',
    //         });
    //     }, 3000);
    // }

    // showErrorPopup(error: string): void {
    //     this.snackBar.open(error || 'Failed to submit application', 'Close', {
    //         duration: 7000,
    //         panelClass: ['error-snackbar'],
    //     });
    // }

    loadEligibilityCriteria(): void {
        if (!this.data.program._id) {
            console.error('Program ID not available.');
            return;
        }

        // Use the service to retrieve eligibility criteria
        this.programSmeService.getEligibilityCriteria(
            this.data.program._id,
            this.userId
        );
    }

    loadUserProjects(): void {
        // Use the existing project service to load projects
        this.projectsService.getUserProjects(this.userId);

        // Subscribe to the service's observables
        this.projectsService.projects$
            .pipe(takeUntil(this.destroy$))
            .subscribe((projects) => {
                this.userProjects = projects;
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

            // Add the field to the form with the pre-filled value if available
            this.criteriaForm.addControl(
                criterion.fieldName,
                this.fb.control(
                    criterion.isPreFilled ? criterion.userValue : '',
                    validators
                )
            );
        });
    }

    onProjectOptionChange(event: any): void {
        this.isCreatingNewProject = event.value === 'new';

        const projectFields = ['title', 'description', 'activitySector'];

        if (this.isCreatingNewProject) {
            // Reset the selected project
            this.projectForm.get('selectedProject')?.clearValidators();
            this.projectForm.get('selectedProject')?.updateValueAndValidity();
            this.projectForm.get('selectedProject')?.setValue('');

            // Enable the fields of the new project
            projectFields.forEach((field) => {
                this.projectForm
                    .get(field)
                    ?.setValidators([Validators.required]);
                this.projectForm.get(field)?.updateValueAndValidity();
            });
        } else {
            // Reset the fields of the new project
            projectFields.forEach((field) => {
                this.projectForm.get(field)?.clearValidators();
                this.projectForm.get(field)?.updateValueAndValidity();
                this.projectForm.get(field)?.setValue('');
            });

            // Enable existing project selection
            this.projectForm
                .get('selectedProject')
                ?.setValidators([Validators.required]);
            this.projectForm.get('selectedProject')?.updateValueAndValidity();
        }
    }

    nextStep(): void {
        // Validate the form of the current step
        if (this.currentStep === 0) {
            if (this.criteriaForm.valid) {
                // Store the current form values before moving to next step
                this.savedCriteriaFormValues = { ...this.criteriaForm.value };
                this.currentStep++;
            } else {
                // Mark all fields as touched to display errors
                Object.keys(this.criteriaForm.controls).forEach((key) => {
                    this.criteriaForm.get(key)?.markAsTouched();
                });
            }
        } else if (this.currentStep === 1) {
            if (this.projectForm.valid) {
                this.submitCandidature();
            } else {
                // Mark all fields as touched to display errors
                Object.keys(this.projectForm.controls).forEach((key) => {
                    // Rest of your validation code
                });
            }
        }
    }

    // Update previousStep() method to restore the form data
    previousStep(): void {
        if (this.currentStep > 0) {
            this.currentStep--;

            // If going back to Step 1, restore the form values
            if (this.currentStep === 0 && this.savedCriteriaFormValues) {
                // Restore values to form controls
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
        // Ne pas gérer le loading ici, car c'est maintenant géré par le service
        try {
            // Prepare the eligibility form data
            const formData: any = {};
            for (const key in this.criteriaForm.controls) {
                formData[key] = this.criteriaForm.get(key)?.value;
            }

            let projectId = '';

            if (this.isCreatingNewProject) {
                // Create a new project
                projectId = await this.createNewProject();
            } else {
                projectId = this.projectForm.get('selectedProject')?.value;
            }

            // Prepare the payload for the application
            const payload: ApplicationPayload = {
                projectId: projectId,
                formData: formData,
                requestedAmount: this.projectForm.get('amount')?.value,
            };

            // Submit the application via the service
            // Pas besoin de gérer les abonnements, car l'état est géré par le service
            this.programSmeService
                .submitApplication(this.data.program._id, this.userId, payload)
                .pipe(takeUntil(this.destroy$))
                .subscribe(); // Laisser le service gérer l'état
        } catch (error) {
            // Gérer les erreurs qui ne sont pas liées à la requête HTTP
            this.showErrorModal(
                error?.message || 'An unexpected error occurred'
            );
        }
    }

    // Method to create a new project using the service
    private createNewProject(): Promise<string> {
        // Use the service's utility function to prepare the data
        const projectData = this.projectsService.prepareProjectData(
            this.projectForm.value
        );

        return new Promise<string>((resolve, reject) => {
            this.projectsService
                .createProject(projectData, this.userId)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: (response) => {
                        if (response && response._id) {
                            resolve(response._id);
                        } else {
                            reject('Project ID not available in the response');
                        }
                    },
                    error: (error) => {
                        error = error;
                        reject(error);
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

    // Method to get the error message for a field
    getErrorMessage(fieldName: string): string {
        const field = this.criteriaForm.get(fieldName);
        if (!field || !field.errors) return '';

        const criterion = this.eligibilityCriteria.find(
            (c) => c.fieldName === fieldName
        );
        if (!criterion) return 'Invalid field';

        for (const rule of criterion.validationRules) {
            if (field.errors['required'] && rule.type === 'REQUIRED') {
                return rule.errorMessage || 'This field is required';
            }
            if (field.errors['min'] && rule.type === 'MIN') {
                return (
                    rule.errorMessage || `Minimum value is ${rule.values[0]}`
                );
            }
            if (field.errors['max'] && rule.type === 'MAX') {
                return (
                    rule.errorMessage || `Maximum value is ${rule.values[0]}`
                );
            }
            if (field.errors['pattern'] && rule.type === 'PATTERN') {
                return rule.errorMessage || 'Invalid format';
            }
        }

        return 'Invalid field';
    }

    // Methods for location array manipulation
    getLocationArray(fieldName: string): FormArray {
        return this.projectForm.get('location')?.get(fieldName) as FormArray;
    }

    addLocationItem(fieldName: string): void {
        const locationArray = this.getLocationArray(fieldName);
        locationArray.push(this.fb.control(''));
    }

    removeLocationItem(fieldName: string, index: number): void {
        const locationArray = this.getLocationArray(fieldName);
        if (locationArray.length > 1) {
            locationArray.removeAt(index);
        }
    }

    // Helper method to check if current step is the last step
    isLastStep(): boolean {
        return this.currentStep === this.totalSteps - 1;
    }
}
