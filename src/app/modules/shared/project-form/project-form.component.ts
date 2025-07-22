import {
    Component,
    Input,
    Output,
    EventEmitter,
    OnInit,
    OnDestroy,
    forwardRef,
} from '@angular/core';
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
    ControlValueAccessor,
    NG_VALUE_ACCESSOR,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ActivitySectorService } from 'app/core/activity-sector/activity-sector.service';
import { ActivitySector } from 'app/core/activity-sector/activity-sector.types';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
    selector: 'app-project-form',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatCheckboxModule,
        MatProgressSpinnerModule,
        MatSnackBarModule,
    ],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => ProjectFormComponent),
            multi: true,
        },
    ],
    templateUrl: './project-form.component.html',
    styleUrls: ['./project-form.component.scss'],
})
export class ProjectFormComponent
    implements OnInit, OnDestroy, ControlValueAccessor
{
    @Input() showCurrencySelector: boolean = true;
    @Input() compact: boolean = false; // For embedded use in application form
    @Output() formValidityChange = new EventEmitter<boolean>();

    projectForm: FormGroup;
    sectors: ActivitySector[] = [];
    sectorsLoading = false;
    sectorsError: string | null = null;
    selectedCurrency = 'EUR';
    currencyOptions = ['FCFA', 'EUR'];

    private destroy$ = new Subject<void>();
    private onChange = (value: any) => {};
    private onTouched = () => {};

    constructor(
        private fb: FormBuilder,
        private activitySectorService: ActivitySectorService,
        private snackBar: MatSnackBar,
        private readonly _errorHandlingService: ErrorHandlingService
    ) {
        this.createForm();
    }

    ngOnInit(): void {
        this.loadSectors();

        // Subscribe to form changes and emit validity
        this.projectForm.statusChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.formValidityChange.emit(this.projectForm.valid);
                this.onChange(this.projectForm.value);
            });

        this.projectForm.valueChanges
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.onChange(this.projectForm.value);
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    // ControlValueAccessor implementation
    writeValue(value: any): void {
        if (value) {
            this.projectForm.patchValue(value, { emitEvent: false });
        }
    }

    registerOnChange(fn: any): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        if (isDisabled) {
            this.projectForm.disable();
        } else {
            this.projectForm.enable();
        }
    }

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

    private createLocationField() {
        return this.fb.control('');
    }

    private loadSectors(): void {
        this.sectorsLoading = true;
        this.sectorsError = null;
        this.projectForm.get('activitySector')?.disable();

        this.activitySectorService.getActivitySectors().subscribe({
            next: (sectors) => {
                this.sectors = sectors;
                this.sectorsLoading = false;
                this.sectorsError = null;
                this.projectForm.get('activitySector')?.enable();
            },
            error: (err) => {
                const processedError =
                    this._errorHandlingService.processError(err);
                this.sectorsError = processedError.message;
                this.sectorsLoading = false;
                this.projectForm.get('activitySector')?.disable();
                this.snackBar.open(processedError.message, 'Close', {
                    duration: 4000,
                    horizontalPosition: 'center',
                    verticalPosition: 'top',
                });
            },
        });
    }

    getSectorTitle(sector: any): string {
        if (sector.Title) {
            return sector.Title;
        } else if (sector.ACTIVITY_SECTOR && sector.ACTIVITY_SECTOR.Title) {
            return sector.ACTIVITY_SECTOR.Title;
        } else if (sector.title) {
            return sector.title;
        }
        return 'Unnamed Sector';
    }

    trackBySectorId(index: number, sector: any): string {
        return sector._id || index.toString();
    }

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

    preventInvalidInput(event: KeyboardEvent): void {
        const invalidChars = ['-', '+', 'e', 'E', '.', ','];
        const key = event.key;

        if (invalidChars.includes(key)) {
            event.preventDefault();
            return;
        }

        const target = event.target as HTMLInputElement;
        const currentValue = target.value;

        if (key === '0' && currentValue === '') {
            event.preventDefault();
            return;
        }
    }

    // Getter methods for location form arrays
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

    addLocation(locationArray: FormArray): void {
        locationArray.push(this.createLocationField());
    }

    removeLocation(locationArray: FormArray, index: number): void {
        if (locationArray.length > 1) {
            locationArray.removeAt(index);
        }
    }

    toggleCurrency(): void {
        this.selectedCurrency =
            this.selectedCurrency === 'EUR' ? 'FCFA' : 'EUR';
    }

    markAllFieldsTouched(): void {
        this.markFormGroupTouched(this.projectForm);
        this.onTouched();
    }

    private markFormGroupTouched(formGroup: FormGroup): void {
        Object.values(formGroup.controls).forEach((control) => {
            control.markAsTouched();

            if (control instanceof FormGroup) {
                this.markFormGroupTouched(control);
            } else if (control instanceof FormArray) {
                control.controls.forEach((arrayControl) => {
                    if (arrayControl instanceof FormGroup) {
                        this.markFormGroupTouched(arrayControl);
                    } else {
                        arrayControl.markAsTouched();
                    }
                });
            }
        });
    }

    // Public method to get form data
    getFormData(): any {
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

        return {
            title: formValue.title,
            description: formValue.description,
            activitySector: formValue.activitySector,
            location: transformedLocation,
            marketAvailability: formValue.marketAvailability,
            hasBusinessPlan: formValue.hasBusinessPlan,
            financingNeeds: formValue.financingNeeds,
        };
    }

    // Public method to check form validity
    isValid(): boolean {
        return this.projectForm.valid;
    }
}
