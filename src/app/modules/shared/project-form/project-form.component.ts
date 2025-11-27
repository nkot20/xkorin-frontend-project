import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  forwardRef,
  OnChanges,
  SimpleChanges,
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
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { ActivitySectorService } from 'app/core/activity-sector/activity-sector.service';
import { ActivitySector } from 'app/core/activity-sector/activity-sector.types';
import { CurrencyService } from 'app/core/currency/currency.service';
import { Currency } from 'app/core/currency/currency.types';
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
    MatTooltipModule,
    MatIconModule,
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
export class ProjectFormComponent implements OnInit, OnDestroy, OnChanges, ControlValueAccessor {
  @Input() showCurrencySelector: boolean = true;
  @Input() compact: boolean = false; // For embedded use in application form
  @Input() initialValue: any | null = null;
  @Output() formValidityChange = new EventEmitter<boolean>();

  projectForm: FormGroup;
  sectors: ActivitySector[] = [];
  sectorsLoading = false;
  sectorsError: string | null = null;
  currencies: Currency[] = [];
  currenciesLoading = false;
  currenciesError: string | null = null;
  selectedCurrency: string = '';

  /** Pretty preview for amount formatting */
  public get formattedFinancingNeeds(): string {
    const amount = this.projectForm?.get('financingNeeds')?.value;
    if (amount === null || amount === undefined || amount === '') return '';
    // If no currency selected yet, don't format or show anything
    const currencySelected = !!this.projectForm?.get('currency')?.value;
    if (!currencySelected) return '';
    const code = this.getSelectedCurrencyCode();
    return this.formatNumberForDisplay(Number(amount), code);
  }

  /** Computed minimal positive amount and step for the selected currency (ISO rules) */
  public get financingMinAmount(): number {
    const code = this.getSelectedCurrencyCode();
    const fraction = this.getCurrencyFractionDigits(code);
    return Math.pow(10, -fraction);
  }
  public get financingStep(): number {
    return this.financingMinAmount;
  }

  private destroy$ = new Subject<void>();
  private onChange = (value: any) => {};
  private onTouched = () => {};

  constructor(
    private fb: FormBuilder,
    private activitySectorService: ActivitySectorService,
    private currencyService: CurrencyService,
    private snackBar: MatSnackBar,
    private readonly _errorHandlingService: ErrorHandlingService
  ) {
    this.createForm();
  }

  ngOnInit(): void {
    this.loadSectors();
    this.loadCurrencies();

    // Subscribe to form changes and emit validity
    this.projectForm.statusChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.formValidityChange.emit(this.projectForm.valid);
      this.onChange(this.projectForm.value);
    });

    this.projectForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.onChange(this.projectForm.value);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialValue'] && changes['initialValue'].currentValue) {
      this.applyInitialValue(changes['initialValue'].currentValue);
    }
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
      financingNeeds: [null, [Validators.required]],
      currency: ['', Validators.required],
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
        const processedError = this._errorHandlingService.processError(err);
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

  private loadCurrencies(): void {
    this.currenciesLoading = true;
    this.currenciesError = null;
    this.projectForm.get('currency')?.disable();

    this.currencyService.getCurrencies().subscribe({
      next: (currencies) => {
        this.currencies = currencies;
        this.currenciesLoading = false;
        this.currenciesError = null;
        this.projectForm.get('currency')?.enable();

        const currentValue = this.projectForm.get('currency')?.value;
        if (!currentValue) {
          // Set default currency to EUR if available
          const eurCurrency = currencies.find((c) => c.isoCode === 'EUR');
          if (eurCurrency) {
            this.selectedCurrency = eurCurrency._id;
            this.projectForm.get('currency')?.setValue(eurCurrency._id);
          } else if (currencies.length > 0) {
            // Fallback to first available currency
            this.selectedCurrency = currencies[0]._id;
            this.projectForm.get('currency')?.setValue(currencies[0]._id);
          }
        } else {
          this.selectedCurrency = currentValue;
        }

        // Setup dynamic validation for currency and amount
        this.setupDynamicValidation();
      },
      error: (err) => {
        const processedError = this._errorHandlingService.processError(err);
        this.currenciesError = processedError.message;
        this.currenciesLoading = false;
        this.projectForm.get('currency')?.disable();
        this.snackBar.open(processedError.message, 'Close', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        });
      },
    });
  }

  /** Set dynamic validators for financing needs when currency changes */
  private setupDynamicValidation(): void {
    const currencyCtrl = this.projectForm.get('currency');
    const amountCtrl = this.projectForm.get('financingNeeds');
    if (!currencyCtrl || !amountCtrl) return;

    const applyValidators = () => {
      const min = this.financingMinAmount;
      amountCtrl.setValidators([Validators.required, Validators.min(min)]);
      amountCtrl.updateValueAndValidity({ emitEvent: false });

      // Currency is always required (like in step1)
      currencyCtrl.setValidators([Validators.required]);
      currencyCtrl.updateValueAndValidity({ emitEvent: false });
    };

    applyValidators();
    currencyCtrl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      applyValidators();
    });
  }

  onSelectOpened(opened: boolean): void {
    // Method to handle select opening/closing events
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

  trackByCurrencyId(index: number, currency: Currency): string {
    return currency._id || index.toString();
  }

  getSelectedCurrencyName(): string {
    if (!this.selectedCurrency || !this.currencies.length) {
      return '';
    }
    const selectedCurrency = this.currencies.find((c) => c._id === this.selectedCurrency);
    return selectedCurrency ? `${selectedCurrency.name} (${selectedCurrency.isoCode})` : '';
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

  onCurrencyChange(currencyId: string): void {
    this.selectedCurrency = currencyId;
    this.projectForm.get('currency')?.setValue(currencyId);

    // Clear the amount field when currency changes (like in step1)
    this.projectForm.get('financingNeeds')?.setValue(null, { emitEvent: false });
  }

  /** Live-format amount input with grouping while keeping numeric control value */
  onFinancingNeedsKeyInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    // Do nothing until a currency is selected
    if (!this.projectForm?.get('currency')?.value) {
      input.value = '';
      this.projectForm.get('financingNeeds')?.setValue(null, { emitEvent: false });
      return;
    }
    const code = this.getSelectedCurrencyCode();
    const fraction = this.getCurrencyFractionDigits(code);

    // Keep only digits and separators, normalize to '.' as decimal
    let raw = (input.value || '').replace(/[^\d.,]/g, '');
    const lastDot = raw.lastIndexOf('.');
    const lastComma = raw.lastIndexOf(',');
    const decSep = lastDot > lastComma ? '.' : lastComma !== -1 ? ',' : null;

    let numericString = '';
    if (decSep) {
      const parts = raw.split(decSep);
      const intDigits = (parts[0] || '').replace(/\D/g, '');
      let fracDigits = (parts[1] || '').replace(/\D/g, '');
      if (fraction === 0) {
        fracDigits = '';
      } else {
        fracDigits = fracDigits.slice(0, fraction);
      }
      numericString = intDigits + (fracDigits ? '.' + fracDigits : '');
    } else {
      numericString = raw.replace(/\D/g, '');
    }

    let value = Number(numericString || '');
    if (!isFinite(value)) value = 0;

    // Update the form control without reformatting loop
    this.projectForm.get('financingNeeds')?.setValue(value, { emitEvent: false });

    // Display formatted text with grouping (no currency symbol)
    input.value = this.formatNumberForDisplay(value, code);
  }

  /** Enforce min and final formatting on blur */
  onFinancingNeedsBlur(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!this.projectForm?.get('currency')?.value) {
      input.value = '';
      this.projectForm.get('financingNeeds')?.setValue(null, { emitEvent: false });
      return;
    }
    const code = this.getSelectedCurrencyCode();
    const fraction = this.getCurrencyFractionDigits(code);
    const min = this.financingMinAmount;
    let value = Number(this.projectForm.get('financingNeeds')?.value || 0);
    if (!isFinite(value) || value < min) value = min;
    const factor = Math.pow(10, fraction);
    value = Math.round(value * factor) / factor;
    this.projectForm.get('financingNeeds')?.setValue(value, { emitEvent: true });
    input.value = this.formatNumberForDisplay(value, code);
  }

  private formatNumberForDisplay(value: number, code: string): string {
    const fraction = this.getCurrencyFractionDigits(code);
    return new Intl.NumberFormat(undefined, {
      useGrouping: true,
      minimumFractionDigits: fraction,
      maximumFractionDigits: fraction,
    }).format(value || 0);
  }

  /** Tooltip content for the financing needs input */
  public getFinancingNeedsTooltip(): string {
    const hasCurrency = !!this.projectForm?.get('currency')?.value;
    if (!hasCurrency) {
      return 'Select a currency to enable the amount field.';
    }
    const code = this.getSelectedCurrencyCode();
    const min = this.financingMinAmount;
    const fraction = this.getCurrencyFractionDigits(code);
    const decimalsText =
      fraction === 0 ? 'no decimals' : `up to ${fraction} decimal${fraction > 1 ? 's' : ''}`;
    return `Currency ${code} • Minimum ${this.formatNumberForDisplay(min, code)} • ${decimalsText}`;
  }

  /** Show tooltip programmatically on touch/click when currency is not selected */
  public showFinancingNeedsTooltipIfNeeded(tooltipRef: any): void {
    if (!this.projectForm?.get('currency')?.value && tooltipRef?.show) {
      tooltipRef.show(0);
    }
  }

  /** Resolve selected currency ISO code */
  private getSelectedCurrencyCode(): string {
    const id = this.projectForm?.get('currency')?.value;
    const found = this.currencies?.find((c) => c._id === id);
    return found?.isoCode || 'USD';
  }

  /** Expose current selected ISO code to template (empty if none) */
  public selectedCurrencyIso(): string {
    const id = this.projectForm?.get('currency')?.value;
    const found = this.currencies?.find((c) => c._id === id);
    return found?.isoCode || '';
  }

  /** Fraction digits per currency (basic set) */
  private getCurrencyFractionDigits(code: string): number {
    try {
      const nf = new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: code,
      });
      const opts = (nf as any).resolvedOptions?.();
      if (opts && typeof opts.minimumFractionDigits === 'number') {
        return opts.minimumFractionDigits;
      }
    } catch {}
    // Fallbacks for common zero-decimal currencies
    const zeroFraction = new Set(['XOF', 'XAF', 'JPY', 'KRW', 'CLP', 'VND']);
    return zeroFraction.has(code) ? 0 : 2;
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
      city: formValue.location.cities.filter((item: string) => item.trim() !== ''),
      department: formValue.location.departments.filter((item: string) => item.trim() !== ''),
      region: formValue.location.regions.filter((item: string) => item.trim() !== ''),
      country: formValue.location.countries.filter((item: string) => item.trim() !== ''),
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
      currency: formValue.currency,
    };
  }

  // Public method to check form validity
  isValid(): boolean {
    return this.projectForm.valid;
  }

  private applyInitialValue(project: any): void {
    if (!project) {
      return;
    }

    const location = project.location || {};
    this.setFormArrayValues(this.cities, location.city || location.cities || []);
    this.setFormArrayValues(this.departments, location.department || location.departments || []);
    this.setFormArrayValues(this.regions, location.region || location.regions || []);
    this.setFormArrayValues(this.countries, location.country || location.countries || []);
    this.setFormArrayValues(
      this.installationSites,
      location.installationSites || location.installationSite || []
    );

    const marketAvailability = {
      local: project.marketAvailability?.local ?? false,
      departmental: project.marketAvailability?.departmental ?? false,
      regional: project.marketAvailability?.regional ?? false,
      national: project.marketAvailability?.national ?? false,
      international: project.marketAvailability?.international ?? false,
    };

    const currencyValue =
      project.currency?._id || project.currency?.id || project.currency || this.selectedCurrency;

    const activitySectorValue =
      project.activitySector?._id || project.activitySector?.id || project.activitySector || '';

    this.projectForm.patchValue(
      {
        title: project.title || '',
        description: project.description || '',
        activitySector: activitySectorValue,
        marketAvailability,
        hasBusinessPlan: project.hasBusinessPlan ?? false,
        financingNeeds: project.financingNeeds ?? null,
        currency: currencyValue || '',
      },
      { emitEvent: false }
    );

    if (currencyValue) {
      this.selectedCurrency = currencyValue;
    }

    this.projectForm.updateValueAndValidity({ emitEvent: false });
    this.formValidityChange.emit(this.projectForm.valid);
  }

  private setFormArrayValues(formArray: FormArray, values: string[] | string): void {
    formArray.clear();
    const normalizedValues = Array.isArray(values)
      ? values
      : typeof values === 'string' && values
        ? [values]
        : [];

    if (normalizedValues.length > 0) {
      normalizedValues.forEach((value) => formArray.push(this.fb.control(value)));
    } else {
      formArray.push(this.createLocationField());
    }
  }
}
