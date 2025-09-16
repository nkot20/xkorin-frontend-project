import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
  AbstractControl,
  ValidationErrors,
  FormArray,
  FormControl,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { Router } from '@angular/router';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatStepperModule } from '@angular/material/stepper';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  of,
  takeUntil,
  Subject,
  finalize,
  Observable,
} from 'rxjs';
import { ProgramService } from 'app/core/program/program.service';
import { Program } from 'app/core/program/program.types';
import { ImprintService } from 'app/core/imprint/imprint.service';
import { StandardFieldService } from 'app/core/standardField/standardField.service';
import { StandardField } from 'app/core/standardField/standardField.types';
import { OptionService } from 'app/core/option/option.service';
import { PhaseService } from 'app/core/phase/phase.service';
import { Option } from 'app/core/option/option.types';
import { Phase } from 'app/core/phase/phase.types';
import {
  ProgramCreationService,
  ProgramSubmissionState,
} from 'app/core/create-program/create-program.service';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { StakeholderDialogComponent } from 'app/modules/shared/stakeholder-dialog/stakeholder-dialog.component';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { AssessmentCriteriaComponent } from 'app/modules/shared/assessment-criteria/assessment-criteria.component';
import { CurrencyService } from 'app/core/currency/currency.service';
import { Currency } from 'app/core/currency/currency.types';

@Component({
  selector: 'app-create-program',
  standalone: true,
  imports: [
    CommonModule,
    MatChipsModule,
    ReactiveFormsModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatStepperModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    TranslocoModule,
    HttpClientModule,
    MatExpansionModule,
    MatIconModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule,
    MatRadioModule,
    MatCheckboxModule,
    MatChipsModule,
    MatSlideToggleModule,
    MatButtonToggleModule,
    AssessmentCriteriaComponent,
  ],
  templateUrl: './create-program.component.html',
  styleUrls: ['./create-program.component.scss'],
})
export class CreateProgramComponent implements OnInit, OnDestroy {
  // ================================
  // COMPONENT PROPERTIES
  // ================================
  public submissionState$: Observable<ProgramSubmissionState>;
  /** Currently active step index (1-based) */
  public currentStep: number = 1;

  /** Step form groups backing each wizard step */
  public step1Form: FormGroup;
  public step2Form: FormGroup;
  public step3Form: FormGroup;
  public step4Form: FormGroup;
  public step5Form: FormGroup;

  /** Stepper metadata used by the custom step header */

  /** Stepper metadata used by the custom step header */
  public steps = [
    {
      label: 'General Information',
      color: 'bg-xkorin-blue',
      title: 'Define General Program Information',
      description:
        "Establish your program's identity and mission. This information will be key to showcasing your initiative.",
      instructionTitle: 'How It Works',
      instructionContent:
        "The <strong>Description</strong> is the public text that will be shown to candidates. Be clear and engaging. The <strong>Objectives</strong> (general and specific) define your program's mission and targets for internal monitoring.",
      instructionBorderColor: 'border-blue-400',
      instructionBgColor: 'bg-blue-50',
      instructionIconColor: 'text-blue-400',
      instructionTextColor: 'text-blue-800',
    },
    {
      label: 'Stakeholder',
      color: 'bg-indigo-600',
      title: 'Identify Program Stakeholders',
      description:
        'Define the key people involved in the program, from coordinators to evaluators. At least one coordinator is required.',
      instructionTitle: 'Key Roles',
      instructionContent:
        'The <strong>Coordinator</strong> is the main point of contact and manages the program. You can add other roles like <strong>Evaluators</strong>, <strong>Mentors</strong>, or <strong>Participants</strong> later.',
      instructionBorderColor: 'border-indigo-400',
      instructionBgColor: 'bg-indigo-50',
      instructionIconColor: 'text-indigo-400',
      instructionTextColor: 'text-indigo-800',
    },
    {
      label: 'Eligibility criteria',
      color: 'bg-indigo-600',
      title: 'Set Eligibility Criteria',
      description:
        'Specify the requirements that applicants must meet to be considered for your program.',
      instructionTitle: 'Defining Your Audience',
      instructionContent:
        'First, choose the <strong>Applicant Type</strong> (an individual or a company). Then, select the fields you want to set criteria for. Each criterion can be marked as <strong>eliminatory</strong> or just important.',
      instructionBorderColor: 'border-indigo-400',
      instructionBgColor: 'bg-indigo-50',
      instructionIconColor: 'text-indigo-400',
      instructionTextColor: 'text-indigo-800',
    },
    {
      label: 'Evaluation criteria',
      color: 'bg-indigo-600',
      title: 'Establish Evaluation Criteria',
      description: 'Define how applications will be scored and compared by your evaluation team.',
      instructionTitle: 'Scoring System',
      instructionContent:
        'Create different groups of criteria (e.g., "Innovation", "Financial Viability"). For each criterion, set a <strong>name</strong>, <strong>description</strong>, and a <strong>weight (coefficient)</strong> to determine its importance in the final score.',
      instructionBorderColor: 'border-indigo-400',
      instructionBgColor: 'bg-indigo-50',
      instructionIconColor: 'text-indigo-400',
      instructionTextColor: 'text-indigo-800',
    },
    {
      label: 'Planning',
      color: 'bg-indigo-600',
      title: 'Plan the Program Timeline',
      description:
        "Set a start date and the duration of each phase to build a clear schedule for your program's lifecycle.",
      instructionTitle: 'Automatic Scheduling',
      instructionContent:
        'Simply select a <strong>Program Start Date</strong> and specify the duration for each step. The end dates for each step and the overall program will be calculated automatically for you.',
      instructionBorderColor: 'border-indigo-400',
      instructionBgColor: 'bg-indigo-50',
      instructionIconColor: 'text-indigo-400',
      instructionTextColor: 'text-indigo-800',
    },
  ];
  /** Tracks the visibility of the instruction box */
  public isInstructionVisible: boolean = true;

  /** Panel states for UI expansion */
  panelStates = {
    identity: true, // default open
    mission: false,
    parameters: false,
  };

  /** Logo preview for step 1 */
  logoPreview: string | ArrayBuffer | null = null;

  /** Available currencies loaded from API */
  public currencies: Currency[] = [];
  public isLoadingCurrencies = false;

  /** State management for step 3 criterion editing */
  public editingCriterionId: string | null = null;

  /** Importance options for Step 3 criteria */
  private allImportanceOptions: Option[] = [];
  public isLoadingImportanceOptions = false;

  /** Loading state for step 5 phases */
  isLoadingPhases = true;
  private loadedPhases = false;

  /** Unsubscribe subject for cleanup */
  private _unsubscribeAll: Subject<any> = new Subject<any>();

  /** Mock data for Step 3 (to be replaced by API calls) */
  mockStandardFieldsNatural = [
    { _id: '68bfb82655907c9a04ff467c', name: 'Age', type: 'date' },
    { _id: 'some-id-2', name: 'Nationality', type: 'text' },
    { _id: 'some-id-3', name: 'Gender', type: 'select' },
  ];

  mockStandardFieldsLegal = [
    { _id: 'some-id-4', name: 'Activity Sector', type: 'text' },
    { _id: 'some-id-5', name: 'Creation Date', type: 'date' },
    { _id: 'some-id-6', name: 'Country', type: 'text' },
  ];

  mockConditions = [
    { value: 'equal_to', label: 'Equal to' },
    { value: 'not_equal_to', label: 'Not equal to' },
    { value: 'greater_than', label: 'Greater than' },
    { value: 'less_than', label: 'Less than' },
    { value: 'contains', label: 'Contains' },
  ];

  // ================================
  // CONSTRUCTOR & LIFECYCLE
  // ================================

  constructor(
    private _formBuilder: FormBuilder,
    private _programCreationService: ProgramCreationService,
    public dialog: MatDialog,
    private _phaseService: PhaseService,
    private _router: Router,
    private _currencyService: CurrencyService,
    private _optionService: OptionService,
    private _snackBar: MatSnackBar
  ) {
    this.submissionState$ = this._programCreationService.state$;
  }

  /** Lifecycle: initialize forms, load saved state, and wire reactive syncing. */
  ngOnInit(): void {
    this._initializeForms();
    this._loadSavedData();
    this._setupFormSynchronization();
    this._setupStep3Logic();
    this._loadCurrencies();
    this._loadImportanceOptions();
  }

  /** Cleanup reactive subscriptions. */
  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  // ================================
  // INITIALIZATION METHODS
  // ================================

  /** Initialize all step forms */
  private _initializeForms(): void {
    this._initializeStep1Form();
    this._initializeStep2Form();
    this._initializeStep3Form();
    this._initializeStep4Form();
    this._initializeStep5Form();
  }

  /** Initialize step 1 form (General Information) */
  private _initializeStep1Form(): void {
    this.step1Form = this._formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(5)]],
      acronym: [''],
      logoProgram: [null],
      description: ['', [Validators.required, Validators.minLength(20)]],
      generalObjective: ['', [Validators.minLength(20)]],
      specificObjectives: ['', [Validators.minLength(10)]],
      category: ['', Validators.required],
      aim: ['Financing', Validators.required],
      currency: [''],
      totalAmountAllocated: [0, [Validators.min(1)]],
      participantCount: [0, [Validators.min(1)]],
      executionLocation: [''],
      // organizationId: ['68c3d8781c402e8d29da1272'],
    });
  }

  /** Initialize step 2 form (Stakeholders) */
  private _initializeStep2Form(): void {
    this.step2Form = this._formBuilder.group({
      stakeholders: this._formBuilder.array([], [Validators.required, Validators.minLength(1)]),
    });
  }

  /** Initialize step 3 form (Eligibility) */
  private _initializeStep3Form(): void {
    this.step3Form = this._formBuilder.group({
      applicantType: [null, Validators.required],
      selectedFields: this._formBuilder.group({}),
      criteria: this._formBuilder.array([]),
    });
  }

  /** Initialize step 4 form (Assessment) */
  private _initializeStep4Form(): void {
    this.step4Form = this._formBuilder.group({
      criteria: [[]],
    });
  }

  /** Initialize step 5 form (Timeline) */
  private _initializeStep5Form(): void {
    this.step5Form = this._formBuilder.group({
      programStartDate: [null, Validators.required],
      phases: this._formBuilder.array([]),
    });
  }

  /** Load saved data from service */
  private _loadSavedData(): void {
    const savedData = this._programCreationService.getProgramData();

    // Load step 1 data
    if (savedData.step1) {
      this.step1Form.patchValue(savedData.step1);
    }

    // Load step 2 data (stakeholders)
    const savedStakeholders = savedData.step2?.stakeholders;
    if (savedStakeholders && savedStakeholders.length > 0) {
      savedStakeholders.forEach((s) => this.addStakeholder(s, false));
    } else {
      this.addStakeholder({ role: 'coordinator' }, true);
    }

    // Load step 3 data
    if (savedData.step3) {
      this.step3Form
        .get('applicantType')
        .setValue(savedData.step3.applicantType, { emitEvent: false });
      this._buildFieldSelectionControls();

      if (savedData.step3.selectedFields) {
        this.selectedFieldsGroup.patchValue(savedData.step3.selectedFields);
      }
    }
  }

  /** Setup form synchronization with service */
  private _setupFormSynchronization(): void {
    this.step1Form.valueChanges.pipe(takeUntil(this._unsubscribeAll)).subscribe((value) => {
      this._programCreationService.setStepData('step1', value);
    });

    this.step2Form.valueChanges.pipe(takeUntil(this._unsubscribeAll)).subscribe((value) => {
      this._programCreationService.setStepData('step2', value);
    });

    this.step3Form.valueChanges
      .pipe(takeUntil(this._unsubscribeAll), debounceTime(500))
      .subscribe((value) => {
        this._programCreationService.setStepData('step3', value);
      });
  }

  /** Setup step 3 specific logic */
  private _setupStep3Logic(): void {
    // Rebuild checkbox list and clear criteria on applicant type changes
    this.step3Form
      .get('applicantType')
      .valueChanges.pipe(takeUntil(this._unsubscribeAll))
      .subscribe(() => {
        this.criteria.clear();
        this._buildFieldSelectionControls();
      });
  }

  // ================================
  // STEP 1: GENERAL INFORMATION
  // ================================

  /** Handle file selection for program logo */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.step1Form.patchValue({ logoProgram: file });
      this.step1Form.get('logoProgram')?.updateValueAndValidity();

      const reader = new FileReader();
      reader.onload = () => {
        this.logoPreview = reader.result;
      };
      reader.readAsDataURL(file);
    }
  }

  /** Toggle panel expansion state */
  togglePanel(panel: string): void {
    this.panelStates[panel] = !this.panelStates[panel];
  }

  /** Load currencies from API */
  private _loadCurrencies(): void {
    this.isLoadingCurrencies = true;
    this._currencyService
      .getCurrencies()
      .pipe(finalize(() => (this.isLoadingCurrencies = false)))
      .subscribe({
        next: (currencies) => {
          this.currencies = currencies;
        },
        error: () => {
          this.currencies = [];
        },
      });
  }

  /** Load importance options for Step 3 from API */
  private _loadImportanceOptions(): void {
    this.isLoadingImportanceOptions = true;
    this._optionService
      .getOptions()
      .pipe(finalize(() => (this.isLoadingImportanceOptions = false)))
      .subscribe({
        next: (resp: { optionsImportant?: Option[]; optionsNotImportant?: Option[] }) => {
          const important = resp.optionsImportant || [];
          const notImportant = resp.optionsNotImportant || [];
          this.allImportanceOptions = [...important, ...notImportant];
        },
        error: () => {
          this.allImportanceOptions = [];
        },
      });
  }

  /** Resolve importance label by option id */
  getImportanceLabel(optionId: string | null | undefined): string {
    if (!optionId) return '';
    const found = this.allImportanceOptions.find((o) => o._id === optionId);
    return found ? found.label : '';
  }

  // ================================
  // STEP 2: STAKEHOLDERS
  // ================================

  /** Get stakeholders form array */
  get stakeholdersFormArray(): FormArray {
    return this.step2Form.get('stakeholders') as FormArray;
  }

  /** Group stakeholders by role for display */
  getStakeholdersByRole(): any[] {
    const stakeholders = this.stakeholdersFormArray.controls;
    const groups: any[] = [];
    const roleGroups: { [key: string]: any[] } = {};

    // Group by role
    stakeholders.forEach((formGroup, index) => {
      const role = formGroup.get('role')?.value;
      if (!roleGroups[role]) {
        roleGroups[role] = [];
      }
      roleGroups[role].push({
        formGroup: formGroup,
        originalIndex: index,
      });
    });

    // Order by predefined roles
    const roleOrder = ['coordinator', 'participant', 'evaluator', 'admin'];

    roleOrder.forEach((role) => {
      if (roleGroups[role]) {
        groups.push({
          role: role,
          stakeholders: roleGroups[role],
        });
      }
    });

    // Add non-predefined roles at the end
    Object.keys(roleGroups).forEach((role) => {
      if (!roleOrder.includes(role)) {
        groups.push({
          role: role,
          stakeholders: roleGroups[role],
        });
      }
    });

    return groups;
  }

  /** Generate initials from full name */
  getInitials(fullName: string): string {
    if (!fullName) return '';
    const names = fullName.split(' ');
    if (names.length === 1) {
      return names[0].charAt(0).toUpperCase();
    }
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  }

  /** Add stakeholder to form array */
  addStakeholder(stakeholder: any, isNew: boolean): void {
    const formGroup = this._formBuilder.group({
      role: [stakeholder.role, Validators.required],
      name: [stakeholder.name || '', Validators.required],
      email: [stakeholder.email || '', [Validators.required, Validators.email]],
      phone: [stakeholder.phone || ''],
      company: [stakeholder.company || ''],
      isNew: [isNew],
    });
    this.stakeholdersFormArray.push(formGroup);
  }

  /** Remove stakeholder from form array */
  removeStakeholder(index: number): void {
    this.stakeholdersFormArray.removeAt(index);
  }

  /** Save coordinator and mark as non-new */
  saveCoordinator(index: number): void {
    const coordinatorGroup = this.stakeholdersFormArray.at(index);
    coordinatorGroup.markAllAsTouched();
    if (coordinatorGroup.valid) {
      coordinatorGroup.get('isNew').setValue(false);
    }
  }

  /** Open stakeholder dialog for add/edit */
  openStakeholderDialog(stakeholderToEdit?: FormGroup, index?: number): void {
    const dialogRef = this.dialog.open(StakeholderDialogComponent, {
      width: '500px',
      data: {
        title: stakeholderToEdit ? 'Edit Stakeholder' : 'Add a new Stakeholder',
        stakeholder: stakeholderToEdit ? stakeholderToEdit.value : null,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        if (stakeholderToEdit) {
          // Edit mode: update existing form group
          this.stakeholdersFormArray.at(index).patchValue(result);
        } else {
          // Create mode: push a new form group
          this.addStakeholder(result, false);
        }
      }
    });
  }

  // ================================
  // STEP 3: ELIGIBILITY CRITERIA
  // ================================

  /** Get criteria form array */
  get criteria(): FormArray {
    return this.step3Form.get('criteria') as FormArray;
  }

  /** Get selected fields form group */
  get selectedFieldsGroup(): FormGroup {
    return this.step3Form.get('selectedFields') as FormGroup;
  }

  /** Get standard fields based on applicant type */
  get standardFields(): any[] {
    const type = this.step3Form.get('applicantType').value;
    return type === 'naturalPerson'
      ? this.mockStandardFieldsNatural
      : type === 'legalEntity'
      ? this.mockStandardFieldsLegal
      : [];
  }

  /** Get criterion control by standard field ID */
  getCriterionControl(standardFieldId: string): FormGroup | null {
    return (
      (this.criteria.controls.find(
        (control) => control.get('standardFieldId').value === standardFieldId
      ) as FormGroup) || null
    );
  }

  /** Build field selection controls when applicant type changes */
  private _buildFieldSelectionControls(): void {
    const currentControls = this.selectedFieldsGroup;
    // Clear old controls to avoid conflicts
    Object.keys(currentControls.controls).forEach((key) => currentControls.removeControl(key));

    // Add new controls for the current standard fields
    this.standardFields.forEach((field) => {
      currentControls.addControl(field._id, new FormControl(false));
    });

    // Subscribe to changes on the newly created checkboxes to manage the criteria list
    this._subscribeToFieldSelectionChanges();
  }

  /** Subscribe to field selection changes */
  private _subscribeToFieldSelectionChanges(): void {
    this.selectedFieldsGroup.valueChanges
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe((selection) => {
        Object.keys(selection).forEach((fieldId) => {
          const isSelected = selection[fieldId];
          const criterionIndex = this.criteria.controls.findIndex(
            (c) => c.get('standardFieldId').value === fieldId
          );

          if (isSelected && criterionIndex === -1) {
            this.criteria.push(this._createCriterionGroup(fieldId));
            // Immediately enter edit mode for the newly added criterion
            this.editCriterion(fieldId);
          } else if (!isSelected && criterionIndex > -1) {
            this.criteria.removeAt(criterionIndex);
            // If the removed criterion was being edited, reset editing state
            if (this.editingCriterionId === fieldId) {
              this.editingCriterionId = null;
            }
          }
        });
      });
  }

  /** Create a new criterion form group */
  private _createCriterionGroup(standardFieldId: string, initialValue: any = {}): FormGroup {
    return this._formBuilder.group({
      entity: [initialValue.entity || 'applicant'],
      standardFieldId: [standardFieldId, Validators.required],
      condition: [initialValue.condition || null, Validators.required],
      value: [initialValue.value || '', Validators.required],
      optionId: [initialValue.optionId || null, Validators.required],
      description: [initialValue.description || ''], // Default to an empty string.
    });
  }

  /** Get friendly string representation of a criterion */
  getFriendlyCriterion(criterionGroup: FormGroup): string {
    if (!criterionGroup) return '';
    const conditionValue = criterionGroup.get('condition')?.value;
    const value = criterionGroup.get('value')?.value;
    const conditionLabel = this.mockConditions.find((c) => c.value === conditionValue)?.label || '';

    if (!value) return '';

    return `${conditionLabel} ${value}`;
  }

  /** Enter edit mode for a criterion */
  editCriterion(fieldId: string): void {
    this.editingCriterionId = fieldId;
  }

  /** Save criterion and exit edit mode */
  saveCriterion(fieldId: string): void {
    const criterion = this.getCriterionControl(fieldId);
    if (criterion && criterion.valid) {
      this.editingCriterionId = null;
    } else {
      criterion?.markAllAsTouched();
    }
  }

  /** Cancel criterion editing */
  cancelCriterion(fieldId: string): void {
    // Disabling the toggle automatically removes the criterion via existing logic
    this.selectedFieldsGroup.get(fieldId)?.setValue(false);
    this.editingCriterionId = null;
  }

  // ================================
  // STEP 4: EVALUATION CRITERIA
  // ================================

  // Step 4 logic is handled by the AssessmentCriteriaComponent
  // No additional methods needed here

  // ================================
  // STEP 5: TIMELINE/PLANNING
  // ================================

  /** Get phases form array */
  get phasesFormArray(): FormArray {
    return this.step5Form.get('phases') as FormArray;
  }

  /** Get steps form array for a specific phase */
  stepsFormArray(phaseIndex: number): FormArray {
    return this.phasesFormArray.at(phaseIndex).get('steps') as FormArray;
  }

  /** Load phases data and build form */
  private _loadPhasesAndBuildForm(): void {
    this.isLoadingPhases = true;
    this._phaseService
      .getPhaseWithStep()
      .pipe(
        finalize(() => {
          this.isLoadingPhases = false;
        })
      )
      .subscribe({
        next: (phasesData: Phase[]) => {
          this._buildPhasesFormArray(phasesData);
          this.loadedPhases = true;
          this._subscribeToTimelineChanges();
        },
        error: () => {
          // Keep loadedPhases as false to allow retry if needed
        },
      });
  }

  /** Build phases form array from data */
  private _buildPhasesFormArray(phases: Phase[]): void {
    phases.forEach((phase) => {
      const stepsArray = phase.steps.map((step) =>
        this._formBuilder.group({
          stepId: [step._id],
          name: [step.name],
          duration: [2, [Validators.required, Validators.min(1)]],
          durationUnit: ['weeks', Validators.required],
          startDate: [{ value: null, disabled: true }],
          endDate: [{ value: null, disabled: true }],
        })
      );
      const phaseGroup = this._formBuilder.group({
        phaseId: [phase._id],
        name: [phase.name],
        steps: this._formBuilder.array(stepsArray),
      });
      this.phasesFormArray.push(phaseGroup);
    });
  }

  /** Subscribe to timeline changes for date recalculation */
  private _subscribeToTimelineChanges(): void {
    this.step5Form.valueChanges
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe(() => this._recalculateDates());
  }

  /** Recalculate dates based on durations */
  private _recalculateDates(): void {
    const { programStartDate } = this.step5Form.getRawValue();
    if (!programStartDate) return;

    let lastEndDate = new Date(programStartDate);
    this.phasesFormArray.controls.forEach((phaseControl) => {
      const steps = phaseControl.get('steps') as FormArray;
      steps.controls.forEach((stepControl) => {
        const { duration, durationUnit } = stepControl.value;
        if (duration > 0) {
          const startDate = new Date(lastEndDate);
          const endDate = new Date(startDate);
          const daysToAdd = durationUnit === 'weeks' ? duration * 7 : duration;
          endDate.setDate(startDate.getDate() + daysToAdd);

          stepControl.patchValue(
            {
              startDate: startDate,
              endDate: endDate,
            },
            { emitEvent: false }
          );

          lastEndDate = endDate;
        }
      });
    });
  }

  /** Transform step 5 data for submission */
  private _transformStep5Data(formValue: any): any {
    const programSteps = [];
    formValue.phases.forEach((phase) => {
      phase.steps.forEach((step) => {
        programSteps.push({
          stepId: step.stepId,
          startDate: step.startDate,
          endDate: step.endDate,
          status: 'pending',
        });
      });
    });

    return {
      startDate: formValue.programStartDate,
      programSteps: programSteps,
    };
  }

  /** Get calculated program end date */
  getProgramEndDate(): Date | null {
    if (!this.phasesFormArray || this.phasesFormArray.length === 0) {
      return null;
    }
    let last: Date | null = null;
    this.phasesFormArray.controls.forEach((phaseControl) => {
      const steps = phaseControl.get('steps') as FormArray | null;
      if (!steps) return;
      steps.controls.forEach((stepControl) => {
        const end = stepControl.get('endDate')?.value as Date | null;
        if (end) {
          if (!last || new Date(end).getTime() > new Date(last).getTime()) {
            last = end;
          }
        }
      });
    });
    return last;
  }

  // ================================
  // NAVIGATION METHODS
  // ================================

  /** Navigate to next step */
  nextStep(): void {
    // step 1
    if (this.currentStep === 1 && this.step1Form.invalid) {
      if (this.step1Form.invalid) {
        this.step1Form.markAllAsTouched();
        this._snackBar.open('Please complete all required fields in General Information.', 'OK', {
          duration: 4000,
          panelClass: ['snackbar-error'],
        });
        return;
      }
      const orgId = '68c3d8781c402e8d29da1272';

      const step1Data = {
        ...this.step1Form.value,
        organizationId: orgId,
      };

      this._programCreationService.setStepData('step1', step1Data);
      return;
    }

    // step 2
    if (this.currentStep === 2) {
      // 1. Validation (your existing code, which is perfect)
      const coordinator = this.stakeholdersFormArray.at(0);
      if (coordinator && coordinator.get('isNew').value) {
        coordinator.markAllAsTouched();
        this._snackBar.open('Please save the Coordinator details to proceed.', 'OK', {
          duration: 4000,
          panelClass: ['snackbar-error'],
        });
        return;
      }
      if (this.step2Form.invalid) {
        this.step2Form.markAllAsTouched();
        this._snackBar.open('Please add at least one valid stakeholder.', 'OK', {
          duration: 4000,
          panelClass: ['snackbar-error'],
        });
        return;
      }

      // 2. SAVE & CLEANUP (the logic to add)
      // Get the raw form data
      const step2Data = this.step2Form.value;

      // Create a new array of stakeholders, removing the 'isNew' property from each
      const cleanedStakeholders = step2Data.stakeholders.map((stakeholder) => {
        const { isNew, ...rest } = stakeholder; // Use object destructuring to exclude 'isNew'
        return rest;
      });

      // Save the cleaned data to the service
      this._programCreationService.setStepData('step2', {
        stakeholders: cleanedStakeholders,
      });
    }
    // step 3
    if (this.currentStep === 3) {
      const applicantTypeCtrl = this.step3Form.get('applicantType');
      const selectedFieldsValue = this.selectedFieldsGroup?.value || {};
      const hasAtLeastOneField = Object.values(selectedFieldsValue).some((v) => !!v);

      if (!applicantTypeCtrl?.value || !hasAtLeastOneField || this.step3Form.invalid) {
        this.step3Form.markAllAsTouched();
        this._snackBar.open('Please select applicant type and at least one field.', 'OK', {
          duration: 4000,
          panelClass: ['snackbar-error'],
        });
        return;
      }
      this._programCreationService.setStepData('step3', this.step3Form.value);
    }
    // step 4
    if (this.currentStep === 4) {
      this._programCreationService.setStepData('step4', this.step4Form.value);
    }

    if (this.currentStep === 5) {
      if (this.step5Form.invalid) {
        this.step5Form.markAllAsTouched();
        this._snackBar.open('Please set the start date and durations for the timeline.', 'OK', {
          duration: 4000,
          panelClass: ['snackbar-error'],
        });
        return;
      }
      const transformedData = this._transformStep5Data(this.step5Form.getRawValue());
      this._programCreationService.setStepData('step5', transformedData);
    }

    if (this.currentStep < this.steps.length) {
      this.currentStep++;
      // Load phases on arriving to step 5 (only once)
      if (this.currentStep === 5 && !this.loadedPhases) {
        this._loadPhasesAndBuildForm();
      }
    }
  }

  /** Navigate to previous step */
  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  /** Navigate directly to a specific step */
  goToStep(step: number): void {
    if (step < this.currentStep) {
      this.currentStep = step;
    }
  }

  // ================================
  // PROGRAM SUBMISSION
  // ================================

  /**
   * Gathers all form data, constructs the payload, and calls the program service to submit the program.
   * The submission state (loading, error, success) is managed by the ProgramService and observed
   * by the component's template via the `submissionState$` observable.
   */
  public submitProgram(): void {
    if (this.step5Form.invalid) {
      this.step5Form.markAllAsTouched();
      // Affichez une notification à l'utilisateur si nécessaire
      console.error("Le formulaire de l'étape 5 est invalide.");
      return; // Arrêter la soumission si le formulaire est invalide
    }
    const transformedStep5Data = this._transformStep5Data(this.step5Form.getRawValue());
    this._programCreationService.setStepData('step5', transformedStep5Data);

    // Get all the data collected from the different steps via the creation service.
    const programData = this._programCreationService.getProgramData();

    // Extract the logo file directly from the step 1 form group.
    const logoFile = this.step1Form.get('logoProgram')?.value;

    // Get the organization ID.
    // This should be replaced with a dynamic value from an authentication or organization service.
    const orgId = '68bfb61055907c9a04ff4679';

    // Create the final JSON payload object.
    // Use object destructuring to exclude the logo file from the step1 data.
    const { logoProgram, ...step1DataWithoutLogo } = programData.step1;
    const { selectedFields, ...step3DataCleaned } = programData.step3;

    const finalPayload = {
      step1: step1DataWithoutLogo,
      step2: programData.step2,
      step3: step3DataCleaned,
      step4: programData.step4,
      step5: programData.step5,
      organizationId: orgId,
    };

    // Create a FormData object to handle the multipart request (JSON data + file).
    const formData = new FormData();

    // Append the JSON data as a single string field. The backend will need to parse this string.
    formData.append('programData', JSON.stringify(finalPayload));

    // Append the logo file only if it exists.
    if (logoFile) {
      formData.append('logoProgram', logoFile, logoFile.name);
    }

    // Call the service to submit the FormData.
    // The service itself will manage the 'isLoading', 'error', and 'success' states.
    this._programCreationService.createCompleteProgram(formData).subscribe({
      next: (response) => {
        // This block runs only on a successful API response.
        console.log('Program created successfully!', response);

        // Perform side effects like cleaning the creation service and navigating away.
        this._programCreationService.reset();
        this._router.navigate(['/programs/list']); // Or a success page.
      },
      error: (err) => {
        // This block runs only on an API error.
        // The error is already set in the service's state, so the UI is updated.
        // We can log it here for debugging purposes.
        console.error('Submission failed:', err);
      },
    });
  }
}
