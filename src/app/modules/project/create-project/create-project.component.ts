import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    ReactiveFormsModule,
    FormsModule,
    FormBuilder,
    FormGroup,
    FormArray,
    Validators,
    ValidationErrors,
    AbstractControl,
} from '@angular/forms';
import {
    MatDialogRef,
    MatDialogModule,
    MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { finalize } from 'rxjs/operators';
import { ProjetsService } from 'app/core/projects/project.service';

import { MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ExamService } from 'app/core/exam/exam.service';
import { AuthService } from 'app/core/auth/auth.service';
import { ActivitySectorService } from 'app/core/activity-sector/activity-sector.service';
import { ActivitySector } from 'app/core/activity-sector/activity-sector.types';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';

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
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatCheckboxModule,
        MatButtonModule,
        MatIconModule,
        MatSnackBarModule,
        MatProgressSpinnerModule,
        FormsModule,
    ],
    templateUrl: './create-project.component.html',
    styleUrls: ['./create-project.component.scss'],
})
export class CreateProjectComponent {
    // Project form group
    projectForm: FormGroup;

    // Project creation state management
    creationState: ProjectCreationState = ProjectCreationState.INITIAL;
    ProjectCreationState = ProjectCreationState;

    // Project and error tracking
    createdProject: any = null;
    creationError: ProjectCreationError | null = null;

    // Dynamic list of activity sectors
    sectors: ActivitySector[] = [];
    sectorsLoading = false;
    sectorsError: string | null = null;

    selectedCurrency = 'EUR'; // default value
    currencyOptions = ['FCFA', 'EUR'];

    // getter usagerId
    get currentUsagerId(): string {
        return this.authService.usagerId;
    }

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<CreateProjectComponent>,
        private projectService: ProjetsService,
        private examService: ExamService,
        private snackBar: MatSnackBar,
        private authService: AuthService,
        @Inject(MAT_DIALOG_DATA) private data: { moduleId: string },
        private router: Router,
        private activitySectorService: ActivitySectorService,
        private readonly _errorHandlingService: ErrorHandlingService
    ) {
        this.createForm();
        this.loadSectors();
    }

    /**
     * Load activity sectors from the API
     */
    private loadSectors(): void {
        this.sectorsLoading = true;
        this.sectorsError = null;
        // Disable the control while loading
        this.projectForm.get('activitySector')?.disable();

        this.activitySectorService.getActivitySectors().subscribe({
            next: (sectors) => {
                this.sectors = sectors;
                this.sectorsLoading = false;
                this.sectorsError = null;
                // Enable the control when loaded
                this.projectForm.get('activitySector')?.enable();
            },
            // Handle errors using the centralized error handling service for consistent UX
            error: (err) => {
                const processedError =
                    this._errorHandlingService.processError(err);
                this.sectorsError = processedError.message;
                this.sectorsLoading = false;
                // Keep the control disabled on error
                this.projectForm.get('activitySector')?.disable();
                this.snackBar.open(processedError.message, 'Close', {
                    duration: 4000,
                    horizontalPosition: 'center',
                    verticalPosition: 'top',
                });
            },
        });
    }

    // Add this method to handle inconsistent sector title structure
    getSectorTitle(sector: any): string {
        // Handle different response structures from API
        if (sector.Title) {
            return sector.Title;
        } else if (sector.ACTIVITY_SECTOR && sector.ACTIVITY_SECTOR.Title) {
            return sector.ACTIVITY_SECTOR.Title;
        } else if (sector.title) {
            return sector.title;
        }
        return 'Unnamed Sector';
    }

    // Update the trackBy method
    trackBySectorId(index: number, sector: any): string {
        return sector._id || index.toString();
    }

    // Create reactive form with validators
    private createForm(): void {
        this.projectForm = this.fb.group({
            title: ['', Validators.required],
            activitySector: ['', Validators.required],
            description: ['', Validators.required],
            location: this.fb.group({
                cities: this.fb.array([this.createLocationField()]),
                departments: this.fb.array([this.createLocationField()]),
                regions: this.fb.array([this.createLocationField()]),
                countries: this.fb.array([this.createLocationField()]),
                installationSites: this.fb.array([this.createLocationField()]),
            }),
            marketAvailability: this.fb.group({
                local: [false],
                departmental: [false],
                regional: [false],
                national: [false],
                international: [false],
            }),
            hasBusinessPlan: [false],
            financingNeeds: [null, [Validators.required, this.validatePrice]],
        });
    }

    // Create a new location input field
    private createLocationField() {
        return this.fb.control('');
    }

    // Getter methods for location form arrays (remain the same)
    get cities(): FormArray {
        return this.projectForm.get('location.cities') as FormArray;
    }
    get departments(): FormArray {
        return this.projectForm.get('location.departments') as FormArray;
    }
    get regions(): FormArray {
        return this.projectForm.get('location.regions') as FormArray;
    }
    get countries(): FormArray {
        return this.projectForm.get('location.countries') as FormArray;
    }
    get installationSites(): FormArray {
        return this.projectForm.get('location.installationSites') as FormArray;
    }

    // to manage price
    // Method to toggle between currencies
    toggleCurrency(): void {
        this.selectedCurrency =
            this.selectedCurrency === 'EUR' ? 'FCFA' : 'EUR';
    }

    // Improved price validation (replaces validatePrice)
    validatePrice(control: AbstractControl): ValidationErrors | null {
        const value = control.value;

        if (value === null || value === undefined || value === '') {
            return { required: true };
        }

        const numericValue = Number(value);

        if (
            isNaN(numericValue) ||
            numericValue < 1 ||
            !Number.isInteger(numericValue)
        ) {
            return { invalidPrice: true };
        }

        return null;
    }

    // Improved method to prevent invalid characters
    preventInvalidInput(event: KeyboardEvent): void {
        const invalidChars = ['-', '+', 'e', 'E', '.', ','];
        const key = event.key;

        // Prevent invalid characters
        if (invalidChars.includes(key)) {
            event.preventDefault();
            return;
        }

        // Prevent 0 as the first character (unless it's the only character)
        const target = event.target as HTMLInputElement;
        const currentValue = target.value;

        if (key === '0' && currentValue === '') {
            event.preventDefault();
            return;
        }
    }

    // Add a new location input field to the specified array
    addLocation(locationArray: FormArray): void {
        locationArray.push(this.createLocationField());
    }

    // Remove a location input field from the specified array
    removeLocation(locationArray: FormArray, index: number): void {
        locationArray.removeAt(index);
    }

    // Cancel project creation and close the dialog
    onCancel(): void {
        this.dialogRef.close();
    }

    // Submit project creation form
    onSubmit(): void {
        if (this.projectForm.invalid) {
            this.markFormGroupTouched(this.projectForm);
            return;
        }

        // Reset state before submission
        this.creationState = ProjectCreationState.LOADING;
        this.createdProject = null;
        this.creationError = null;

        // Prepare project data
        const projectData = this.prepareProjectData();

        // Submit project
        this.projectService
            .createProject(projectData, this.currentUsagerId)
            .pipe(
                finalize(() => {
                    // Ensure loading state is handled
                })
            )
            .subscribe({
                next: (response) => {
                    this.createdProject = response;

                    // create exam for project
                    this.createExamForProject(this.createdProject._id);
                },
                // Handle errors using the centralized error handling service for consistent UX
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
        // You need to add a method in examService to retrieve the exam by projectId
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

    // Prepare project data for submission
    private prepareProjectData(): any {
        const formValue = this.projectForm.value;

        // Transform location data
        const transformedLocation = {
            city: formValue.location.cities.filter(
                (item: string) => item.trim() !== ''
            ),
            department: formValue.location.departments.filter(
                (item: string) => item.trim() !== ''
            ),
            region: formValue.location.regions.filter(
                (item: string) => item.trim() !== ''
            ),
            country: formValue.location.countries.filter(
                (item: string) => item.trim() !== ''
            ),
            installationSites: formValue.location.installationSites.filter(
                (item: string) => item.trim() !== ''
            ),
        };

        // Prepare full project data
        const projectData = {
            title: formValue.title,
            description: formValue.description,
            activitySector: formValue.activitySector,
            location: transformedLocation,
            marketAvailability: formValue.marketAvailability,
            hasBusinessPlan: formValue.hasBusinessPlan,
            financingNeeds: formValue.financingNeeds,
        };

        return projectData;
    }

    // Mark all form controls as touched to trigger validation
    private markFormGroupTouched(formGroup: FormGroup): void {
        Object.values(formGroup.controls).forEach((control) => {
            control.markAsTouched();

            if (control instanceof FormGroup) {
                this.markFormGroupTouched(control);
            }
        });
    }

    // Reset form to initial state
    resetForm() {
        this.projectForm.reset();
        this.creationState = ProjectCreationState.INITIAL;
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
