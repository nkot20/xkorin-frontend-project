import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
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
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';
import { ProgramService } from 'app/core/program/program.service';
import { Program } from 'app/core/program/program.types';
import { ImprintService } from 'app/core/imprint/imprint.service';
import { StandardFieldService } from 'app/core/standardField/standardField.service';
import { StandardField } from 'app/core/standardField/standardField.types';
import { OptionService } from 'app/core/option/option.service';
import { PhaseService } from 'app/core/phase/phase.service';
import { Option } from 'app/core/option/option.types';
import { Phase } from 'app/core/phase/phase.types';

// Use any type for phases to handle additional properties like validation errors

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
    MatChipsModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatStepperModule,
    MatProgressSpinnerModule,
    TranslocoModule,
    HttpClientModule
  ],
  templateUrl: './create-program.component.html',
  styleUrls: ['./create-program.component.css']
})
export class CreateProgramComponent implements OnInit {
  // Properties of the program step forms
  generalInfoFormGroup!: FormGroup;
  eligibityCriteriaFormGroup!: FormGroup;
  assessmentCriteriaFormGroup!: FormGroup;
  phasesFormGroup!: FormGroup;
  programForm: FormGroup;

  objectives = ['Financing', 'Grant', 'Support'];
  beneficiaries = ['Project Owner', 'Resources provider', 'partner', 'Business Development Expert'];
  signaturePreview: string | ArrayBuffer | null = null;
  imprints: any[] = [];
  selectedImprintIds: string[] = [];
  institutionId: string;
  selectedFile: File | null = null;
  selectedSignatureFile: File | null = null; // Add signature file property
  selectedOptions: string[] = [];
  imagePreview: string | null = null;
  formData: Program;
  
  // Properties for stepper management
  currentStep = 1;
  totalSteps = 5;
  
  // Labels of steps - will be translated
  stepLabels = [
    'CreateProgram.steps.general-information',
    'CreateProgram.steps.eligibility-criteria',
    'CreateProgram.steps.evaluation-criteria',
    'CreateProgram.steps.program-process',
    'CreateProgram.steps.summary'
  ];

  private standardFields: StandardField[] = [];
  private options: Option[] = [];
  private phases: any[] = [];

  generalInformationFields = [];

  selectedFields: StandardField[] = [];
  ImportanceOptions: any[] = [];

  // Properties for managing criteria
  selectedImportance: string = '';

  // Array of criteria
  criteria: { title: string, importanceId: string, tempId?: string }[] = [];

  // Properties to store eligibility field configurations
  fieldConfigurations: { [fieldId: string]: any } = {};

  // New property to store the importance of eligibility fields
  eligibilityFieldImportance: { [fieldId: string]: string } = {};

  // Location properties
  locationSearchQuery: string = '';
  locationSuggestions: any[] = [];
  selectedLocation: any = null;
  loadingLocation: boolean = false;
  isGettingCurrentLocation: boolean = false;

  // Loading states for responsive UI
  isLoadingFormData: boolean = false;
  isLoadingObjectives: boolean = false;
  isLoadingBeneficiaries: boolean = false;
  isLoadingImprints: boolean = false;
  isUploadingLogo: boolean = false;
  isUploadingSignature: boolean = false;

  // Loading states for Step 2 - Eligibility Criteria
  isLoadingEligibilityCriteria: boolean = false;
  isLoadingCriteriaList: boolean = false;
  isSearchingCriteria: boolean = false;
  isLoadingSelectedCriteria: boolean = false;
  isLoadingImportanceOptions: boolean = false;
  
  // Loading states for Step 3 - Assessment Criteria
  isLoadingAssessmentCriteria: boolean = false;
  isLoadingCriteriaDetails: boolean = false;
  isAddingCriterion: boolean = false;
  isSavingCriteria: boolean = false;
  isAssessmentCriteriaSaved: boolean = false;
  
  // Loading states for Step 4 - Program Phases
  isLoadingPhases: boolean = false;
  isAddingPhase: boolean = false;
  isSavingPhases: boolean = false;
  
  // Loading states for Step 5 - Summary
  isLoadingSummary: boolean = false;
  isLoadingGeneralInfo: boolean = false;
  
  // Search and filtering for Step 2
  criteriaSearchQuery: string = '';
  filteredGeneralInformationFields: StandardField[] = [];

  // Success overlay state
  showSuccessOverlay: boolean = false;

  // Date range validator
  dateRangeValidator = (control: AbstractControl): ValidationErrors | null => {
    const startDate = control.get('startDate')?.value;
    const endDate = control.get('endDate')?.value;
    
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      control.get('startDate')?.setErrors({ dateRange: true });
      control.get('endDate')?.setErrors({ dateRange: true });
      return { dateRange: true };
    }
    
    // Clear date range errors if dates are valid
    if (control.get('startDate')?.hasError('dateRange')) {
      const startErrors = control.get('startDate')?.errors;
      if (startErrors) {
        delete startErrors['dateRange'];
        if (Object.keys(startErrors).length === 0) {
          control.get('startDate')?.setErrors(null);
        }
      }
    }
    
    if (control.get('endDate')?.hasError('dateRange')) {
      const endErrors = control.get('endDate')?.errors;
      if (endErrors) {
        delete endErrors['dateRange'];
        if (Object.keys(endErrors).length === 0) {
          control.get('endDate')?.setErrors(null);
        }
      }
    }
    
    return null;
  };

  constructor(
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly programService: ProgramService,
    private readonly imprintService: ImprintService,
    private readonly standardFieldService: StandardFieldService,
    private readonly optionService: OptionService,
    private readonly phaseService: PhaseService,
    private readonly translocoService: TranslocoService,
    private readonly http: HttpClient
  ) {
    // General information form with date validation
    this.generalInfoFormGroup = this.fb.group({
      name: ['', Validators.required],
      acronym: ['', Validators.required],
      generalObjectives: ['', Validators.required],
      specificObjectives: ['', Validators.required],
      description: ['', Validators.required],
      numberOfParticipants: ['', [Validators.required, Validators.min(1)]],
      amount: ['', [Validators.required, Validators.min(0)]],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      coordinatorName: ['', Validators.required],
      projectManagerName: ['', Validators.required],
      projectBeneficiaries: ['', Validators.required],//List
      executionLocation: ['', Validators.required],
      logoProgram: ['', Validators.required],
      imprintIds: ['', Validators.required],
      coordinatorSignature: ['', Validators.required],
    }, { validators: this.dateRangeValidator });

    // Eligibility criteria form
    this.eligibityCriteriaFormGroup = this.fb.group({
      eligibilityCriteria: ['', Validators.required],
    });
    
    // Evaluation criteria form
    this.assessmentCriteriaFormGroup = this.fb.group({
      evaluationCriteria: ['', Validators.required],
    });

    // Program process form
    this.phasesFormGroup = this.fb.group({
      phases: ['', Validators.required],
    });


    this.institutionId = (localStorage.getItem('institutionId') ?? '').toString();
  }

  // Method to ensure its availability in the template
  hasValidCriteria(): boolean {
    // Check if all criteria have a title and importance
    return this.criteria.every(criterion => 
      criterion.title && criterion.title.trim() !== '' && 
      criterion.importanceId && criterion.importanceId.trim() !== ''
    );
  }

  // Additional methods used in the template
  hasNoCriteria(): boolean {
    return this.criteria.length === 0;
  }

  hasCriteria(): boolean {
    return this.criteria.length > 0;
  }

  isCriterionInvalid(criterion: any): boolean {
    return !criterion.title || criterion.title.trim() === '' || !criterion.importanceId || criterion.importanceId.trim() === '';
  }

  isCriterionMissingImportance(criterion: any): boolean {
    return criterion.title && criterion.title.trim() !== '' && (!criterion.importanceId || criterion.importanceId.trim() === '');
  }

  // Method to preview the program before submission (used in the template)
  previewProgram(): void {
    alert("La fonctionnalité d'aperçu n'est pas encore implémentée.");
  }

  ngOnInit(): void {
    this.loadImprints();
    this.loadOptions();
    this.loadStandardFields();
    this.getPhases();
    this.initializeEligibilityCriteria();
    
    // Initialize a single empty criterion by default
    if (this.criteria.length === 0) {
      this.criteria.push(
        { title: '', importanceId: '', tempId: 'criterion-' + new Date().getTime() }
      );
    }
  }

  // Method to handle step 3 initialization
  initializeAssessmentCriteria(): void {
    this.isLoadingAssessmentCriteria = true;
    
    // Simulate loading time for assessment criteria
    setTimeout(() => {
      this.isLoadingAssessmentCriteria = false;
    }, 1000);
  }

  onSubmit(): void {
    if (this.generalInfoFormGroup.valid) {
      const formData: Program = {
        ...this.generalInfoFormGroup.value,
        startDate: this.generalInfoFormGroup.get('startDate')?.value,
        endDate: this.generalInfoFormGroup.get('endDate')?.value,
        logoProgram: this.imagePreview || 'https://example.com/default-logo.png',
        imprintIds: this.selectedImprintIds,
        criteria: this.criteria.map(criterion => ({
          title: criterion.title,
          importanceId: criterion.importanceId
        }))
      };

      this.programService.createProgram([formData]).subscribe({
        next: (response) => {
          // Handle success
        },
        error: (error) => {
          // Handle error
        },
        complete: () => {
          this.router.navigate(['/programs']);
        }
      });
    }
  }

  loadImprints(): void {
    this.isLoadingImprints = true;
    this.imprintService.getImprints().subscribe({
      next: (response) => {
        this.imprints = response;
        this.isLoadingImprints = false;
      },
      error: (error) => {
        this.isLoadingImprints = false;
      }
    });
  }
  
  toggleImprint(imprintId: string): void {
    if (!Array.isArray(this.selectedImprintIds)) {
      this.selectedImprintIds = [];
    }
  
    if (this.selectedImprintIds.includes(imprintId)) {
      this.selectedImprintIds = this.selectedImprintIds.filter(id => id !== imprintId);
    } else {
      this.selectedImprintIds = [...this.selectedImprintIds, imprintId];
    }
    this.generalInfoFormGroup.patchValue({ imprintIds: this.selectedImprintIds });
    //this.generalInfoFormGroup.get('imprintIds')?.setValue(this.selectedImprintIds);
  }

  onCancel(): void {
    this.router.navigate(['/programs']);
  }

  selectImprint(imprintId: string): void {
    const index = this.selectedImprintIds.indexOf(imprintId);
    if (index === -1) {
      this.selectedImprintIds.push(imprintId);
    } else {
      this.selectedImprintIds.splice(index, 1);
    }
    //this.generalInfoFormGroup.patchValue({ imprintIds: this.selectedImprintIds });
    this.generalInfoFormGroup.get('imprintIds')?.setValue(this.selectedImprintIds);
  }

  selectOption(optionName: string): void {
    const index = this.selectedOptions.indexOf(optionName);
    if (index === -1) {
      this.selectedOptions.push(optionName);
      const field = this.standardFields.find(f => f.name === optionName);
      if (field) {
        this.selectedFields.push(field);
      }
    } else {
      this.selectedOptions.splice(index, 1);
      this.selectedFields = this.selectedFields.filter(f => f.name !== optionName);
    }
  }

  removeField(fieldName: string): void {
    this.selectedOptions = this.selectedOptions.filter(name => name !== fieldName);
    this.selectedFields = this.selectedFields.filter(f => f.name !== fieldName);
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.isUploadingLogo = true;
      this.selectedFile = file;
      
      // Simulate upload delay (remove this in real implementation)
      setTimeout(() => {
        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
          this.imagePreview = e.target?.result as string;
          this.isUploadingLogo = false;
        };
        reader.readAsDataURL(file);
        
        // Update form control
        this.generalInfoFormGroup.patchValue({ logoProgram: file });
      }, 1000);
    }
  }

  clearLogo(): void {
    this.selectedFile = null;
    this.imagePreview = null;
    this.generalInfoFormGroup.patchValue({ logoProgram: null });
    
    // Reset file input
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  /**
   * Handle signature file selection
   */
  onSignatureFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.isUploadingSignature = true;
      this.selectedSignatureFile = file;
      
      // Simulate upload delay (remove this in real implementation)
      setTimeout(() => {
        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
          this.signaturePreview = e.target?.result as string;
          this.isUploadingSignature = false;
        };
        reader.readAsDataURL(file);
        
        // Update form control
        this.generalInfoFormGroup.patchValue({ coordinatorSignature: file });
      }, 1000);
    }
  }

  clearSignature(): void {
    this.selectedSignatureFile = null;
    this.signaturePreview = null;
    this.generalInfoFormGroup.patchValue({ coordinatorSignature: null });
    
    // Reset signature file input
    const signatureFileInput = document.querySelector('input[type="file"]#signatureFileInput') as HTMLInputElement;
    if (signatureFileInput) {
      signatureFileInput.value = '';
    }
  }
  
  // Methods for stepper navigation
  nextStep(): void {
    // Synchronize current step form data
    this.syncCurrentStepFormData();
    
    if (this.currentStep < this.totalSteps) {
      const previousStep = this.currentStep;
      
      // Show congratulations message for completing the previous step
      this.showStepCompletionMessage(previousStep);
      
      // Move to next step after showing message
      setTimeout(() => {
        this.currentStep++;
        
        // Initialize loading states for specific steps
        if (this.currentStep === 2) {
          this.initializeEligibilityCriteria();
        } else if (this.currentStep === 3) {
          this.initializeAssessmentCriteria();
        } else if (this.currentStep === 4) {
          this.getPhases();
        } else if (this.currentStep === 5) {
          this.loadSummaryData();
        }
      }, 1500); // Allow time to read the congratulations message
    }
  }
  
  prevStep(): void {
    // Synchronize current step form data
    this.syncCurrentStepFormData();
    
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }
  
  goToStep(step: number): void {
    // Synchronize current step form data
    this.syncCurrentStepFormData();
    
    if (step >= 1 && step <= this.totalSteps) {
      this.currentStep = step;
    }
  }
  
  /**
   * Synchronize current step form data
   * No need to synchronize with programForm
   * Keep this method empty but retain it for compatibility
   * with the rest of the code that calls it
   */
  syncCurrentStepFormData(): void {
    
  }


  // Get the standard fields
  getStandardField(): void {
    this.standardFieldService.getStandardField().subscribe({
      next: (response) => {
        //this.standardFields = response;
      },
      error: (error) => {

      }
    });
  }

  // Redirect to the new method
  loadOptions(): void {
    this.isLoadingObjectives = true;
    this.optionService.getOptions().subscribe({
      next: (response) => {
        // Check if the response contains importance options
        let importanceOptions = [];
        
        // Try to retrieve importance options in different possible ways
        if (response && response.Importance && Array.isArray(response.Importance)) {
          importanceOptions = response.Importance;
        } else if (response && response.optionsImportant && Array.isArray(response.optionsImportant)) {
          importanceOptions = response.optionsImportant;
        } else if (Array.isArray(response)) {
          // If the response is directly an array
          importanceOptions = response;
        }
        
        if (importanceOptions.length > 0) {
          // Transformation and sorting of options (from most important to least important)
          this.ImportanceOptions = importanceOptions
            .map(option => ({
          ...option,
              // Ensure all necessary properties are present
              label: option.label || 'Sans étiquette',
              position: option.position || 'center',
              value: option.value || 0
            }))
            .sort((a, b) => b.value - a.value);
          
          // Check the structure of the first element
          if (this.ImportanceOptions.length > 0) {
          }
        } else {
          // Create some default options to avoid an empty interface
          this.ImportanceOptions = [
            { _id: 'default_1', label: 'Très important', value: 5, position: 'right' },
            { _id: 'default_2', label: 'Important', value: 4, position: 'right' },
            { _id: 'default_3', label: 'Neutre', value: 3, position: 'center' },
            { _id: 'default_4', label: 'Peu important', value: 2, position: 'left' },
            { _id: 'default_5', label: 'Pas important', value: 1, position: 'left' }
          ];
        }
        this.isLoadingObjectives = false;
      },
      error: (error) => {
        // Create default options in case of error
        this.ImportanceOptions = [
          { _id: 'default_1', label: 'Très important', value: 5, position: 'right' },
          { _id: 'default_2', label: 'Important', value: 4, position: 'right' },
          { _id: 'default_3', label: 'Neutre', value: 3, position: 'center' },
          { _id: 'default_4', label: 'Peu important', value: 2, position: 'left' },
          { _id: 'default_5', label: 'Pas important', value: 1, position: 'left' }
        ];
        this.isLoadingObjectives = false;
      }
    });
  }

  // Get the phases
  getPhases(): void {
    this.isLoadingPhases = true;
    this.phaseService.getPhaseWithStep().subscribe({
      next: (response: any) => {
        this.phases = response.map((phase, phaseIndex) => {
          // Initialize phase dates based on step dates or general form dates
          const stepsWithDates = phase.steps.map((step, stepIndex) => {
            let stepStartDate = step.startDate || null;
            let stepEndDate = step.endDate || null;
            
            // Pre-fill first and last step dates with general form dates
            const generalStartDate = this.generalInfoFormGroup?.get('startDate')?.value;
            const generalEndDate = this.generalInfoFormGroup?.get('endDate')?.value;
            
            if (phaseIndex === 0 && stepIndex === 0 && !stepStartDate && generalStartDate) {
              stepStartDate = generalStartDate;
            }
            
            if (phaseIndex === response.length - 1 && stepIndex === phase.steps.length - 1 && !stepEndDate && generalEndDate) {
              stepEndDate = generalEndDate;
            }
            
            return {
              ...step,
              startDate: stepStartDate,
              endDate: stepEndDate,
              startDateError: null,
              endDateError: null
            };
          });
          
          // Calculate phase dates from steps
          const phaseStartDate = this.calculatePhaseStartDate(stepsWithDates);
          const phaseEndDate = this.calculatePhaseEndDate(stepsWithDates);
          
          return {
            ...phase,
            startDate: phaseStartDate,
            endDate: phaseEndDate,
            startDateError: null,
            endDateError: null,
            steps: stepsWithDates
          };
        });
        
        this.isLoadingPhases = false;
      },
      error: (error) => {
        this.isLoadingPhases = false;
        
      }
    });
  }

  // Calculate phase start date from its steps
  calculatePhaseStartDate(steps: any[]): Date | null {
    const stepDates = steps
      .map(step => step.startDate)
      .filter(date => date !== null && date !== undefined)
      .map(date => new Date(date));
    
    if (stepDates.length === 0) return null;
    
    return new Date(Math.min(...stepDates.map(date => date.getTime())));
  }

  // Calculate phase end date from its steps
  calculatePhaseEndDate(steps: any[]): Date | null {
    const stepDates = steps
      .map(step => step.endDate)
      .filter(date => date !== null && date !== undefined)
      .map(date => new Date(date));
    
    if (stepDates.length === 0) return null;
    
    return new Date(Math.max(...stepDates.map(date => date.getTime())));
  }

  // Synchronize phase dates when step dates change
  syncPhaseDatesWithSteps(phaseIndex: number): void {
    const phase = this.phases[phaseIndex];
    if (!phase || !phase.steps) return;
    
    const newStartDate = this.calculatePhaseStartDate(phase.steps);
    const newEndDate = this.calculatePhaseEndDate(phase.steps);
    
    phase.startDate = newStartDate;
    phase.endDate = newEndDate;
    
    // Clear any existing phase date errors
    phase.startDateError = null;
    phase.endDateError = null;
  }

  loadStandardFields(): void {
    this.standardFieldService.getStandardField().subscribe({
      next: (response) => {
        this.standardFields = response.data.map(field => ({
          ...field,
          options: field.options || []
        }));
        
        this.generalInformationFields = this.standardFields.map(field => ({ 
          name: field.name,
          _id: field._id,
          type: field.type,
          options: field.options
        }));
        
      },
      error: (error) => {
      }
    });
  }

  // Method to add a criterion
  addCriterion(): void {
    this.isAddingCriterion = true;
    
    // Simulate API call delay for better UX
    setTimeout(() => {
      // Create a new criterion with a unique ID
      const newCriterion = { 
        title: '', 
        importanceId: '',
        tempId: 'criterion_' + new Date().getTime()
      };
      
      // Add the criterion to the array
      this.criteria.push(newCriterion);
      this.isAddingCriterion = false;
    }, 500);
  }

  // Method to remove a criterion
  removeCriterion(index: number): void {
    this.criteria.splice(index, 1);
  }


  // Method to get the label of an option from its ID
  getOptionLabel(optionId: string): string {
    const option = this.ImportanceOptions.find(opt => opt._id === optionId);
    return option ? option.label : 'Unknown option';
  }

  loadPhases(): void {
    this.phaseService.getPhaseWithStep().subscribe({
      next: (response: any) => {
        // Add startDate and endDate properties with default values
        const currentDate = new Date();
        
        this.phases = response.map((phase, phaseIndex) => {
          // Calculate start and end dates for each phase
          const phaseStartDate = new Date(currentDate);
          phaseStartDate.setMonth(currentDate.getMonth() + phaseIndex);
          
          const phaseEndDate = new Date(phaseStartDate);
          phaseEndDate.setMonth(phaseStartDate.getMonth() + 1);
          
          return {
            ...phase,
            startDate: phase.startDate || phaseStartDate,
            endDate: phase.endDate || phaseEndDate,
            steps: phase.steps.map((step, stepIndex) => {
              // Calculate start and end dates for each step
              const stepStartDate = new Date(phaseStartDate);
              stepStartDate.setDate(phaseStartDate.getDate() + (stepIndex * 7));
              
              const stepEndDate = new Date(stepStartDate);
              stepEndDate.setDate(stepStartDate.getDate() + 6);
              
              return {
                ...step,
                startDate: step.startDate || stepStartDate,
                endDate: step.endDate || stepEndDate
              };
            })
          };
        });
        
      },
      error: (error) => {
      }
    });
  }

  // New method to format dates for HTML input
  formatDateForInput(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    
    // Format yyyy-MM-dd required for input[type="date"]
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    return `${d.getFullYear()}-${month}-${day}`;
  }

  handlePhaseChange(phase: any, field: string, value: any, phaseIndex: number): void {
    const newDate = new Date(value);
    
    if (field === 'startDate') {
      phase.startDate = newDate;
      phase.startDateError = null;
      
      // Validate against previous phase end date
      if (phaseIndex > 0) {
        const previousPhase = this.phases[phaseIndex - 1];
        if (previousPhase.endDate && newDate < previousPhase.endDate) {
          phase.startDateError = this.translocoService.translate('CreateProgram.errors.phase-start-after-previous');
        }
      }
      
      // Validate against program start date
      const programStartDate = this.generalInfoFormGroup.get('startDate')?.value;
      if (programStartDate && newDate < new Date(programStartDate)) {
        phase.startDateError = this.translocoService.translate('CreateProgram.errors.phase-start-before-program');
      }
      
      // Validate against phase end date
      if (phase.endDate && newDate >= phase.endDate) {
        phase.startDateError = this.translocoService.translate('CreateProgram.errors.phase-start-before-end');
      }
      
    } else if (field === 'endDate') {
      phase.endDate = newDate;
      phase.endDateError = null;
      
      // Validate against next phase start date
      if (phaseIndex < this.phases.length - 1) {
        const nextPhase = this.phases[phaseIndex + 1];
        if (nextPhase.startDate && newDate > nextPhase.startDate) {
          phase.endDateError = this.translocoService.translate('CreateProgram.errors.phase-end-before-next');
        }
      }
      
      // Validate against program end date
      const programEndDate = this.generalInfoFormGroup.get('endDate')?.value;
      if (programEndDate && newDate > new Date(programEndDate)) {
        phase.endDateError = this.translocoService.translate('CreateProgram.errors.phase-end-after-program');
      }
      
      // Validate against phase start date
      if (phase.startDate && newDate <= phase.startDate) {
        phase.endDateError = this.translocoService.translate('CreateProgram.errors.phase-end-after-start');
      }
    }
    
    this.validateDateSequence();
    this.syncForms();
  }

  handleStepChange(step: any, field: string, value: any, phaseIndex: number, stepIndex: number): void {
    const date = new Date(value);
    const isValidDate = !isNaN(date.getTime());
    
    if (!isValidDate && value) {
      step[field + 'Error'] = this.translocoService.translate('CreateProgram.errors.invalid-date');
      return;
    }
    
    // Clear previous errors
    step[field + 'Error'] = null;
    
    // Update the step date
    step[field] = isValidDate ? date : null;
    
    // Validate step date constraints
    const currentPhase = this.phases[phaseIndex];
    const currentStep = currentPhase.steps[stepIndex];
    
    if (field === 'startDate') {
      // Check if start date is after end date
      if (currentStep.endDate && isValidDate && date > new Date(currentStep.endDate)) {
        step.startDateError = this.translocoService.translate('CreateProgram.errors.step-start-after-end');
        return;
      }
      
      // Check if start date is before previous step's end date
      if (stepIndex > 0) {
        const previousStep = currentPhase.steps[stepIndex - 1];
        if (previousStep.endDate && isValidDate && date < new Date(previousStep.endDate)) {
          step.startDateError = this.translocoService.translate('CreateProgram.errors.step-start-before-previous');
          return;
        }
      }
    } else if (field === 'endDate') {
      // Check if end date is before start date
      if (currentStep.startDate && isValidDate && date < new Date(currentStep.startDate)) {
        step.endDateError = this.translocoService.translate('CreateProgram.errors.step-end-before-start');
        return;
      }
      
      // Check if end date is after next step's start date
      if (stepIndex < currentPhase.steps.length - 1) {
        const nextStep = currentPhase.steps[stepIndex + 1];
        if (nextStep.startDate && isValidDate && date > new Date(nextStep.startDate)) {
          step.endDateError = this.translocoService.translate('CreateProgram.errors.step-end-after-next');
          return;
        }
      }
    }
    
    // Synchronize phase dates with steps after a valid step date change
    if (isValidDate) {
      this.syncPhaseDatesWithSteps(phaseIndex);
    }
    
    // Revalidate the entire date sequence
    this.validateDateSequence();
  }

  // Keep existing methods for backward compatibility
  // Removed deprecated methods - using direct calls in template with proper arguments

  /**
   * Synchronize generalInfoFormGroup with programForm
   */
  syncForms(): void {
    // Synchronize generalInfoFormGroup with programForm
    if (this.generalInfoFormGroup.valid) {
      Object.keys(this.generalInfoFormGroup.controls).forEach(key => {
        const value = this.generalInfoFormGroup.get(key)?.value;
        if (this.programForm.get(key)) {
          this.programForm.get(key)?.setValue(value);
        }
      });
    }
    
    // Ensure selected imprints are in programForm
    this.programForm.patchValue({ imprintIds: this.selectedImprintIds });
  }

  /**
   * Validate all program data and return a report of missing fields
   */
  validateProgramData(): { isValid: boolean, missingFields: any } {
    const missingFields = {
      generalInfo: [],
      eligibility: [],
      assessment: [],
      phases: []
    };
    
    // Validation of step 1: General Information
    const requiredGeneralFields = [
      { key: 'name', label: 'Program name' },
      { key: 'acronym', label: 'Acronym' },
      { key: 'generalObjectives', label: 'General objectives' },
      { key: 'coordinatorName', label: 'Coordinator name' },
      { key: 'projectManagerName', label: 'Project manager name' },
      { key: 'projectBeneficiaries', label: 'Project beneficiaries' },
      { key: 'startDate', label: 'Start date' },
      { key: 'endDate', label: 'End date' },
      { key: 'numberOfParticipants', label: 'Number of participants' },
      { key: 'amount', label: 'Amount' }
    ];
    
    // Use generalInfoFormGroup directly instead of programForm
    requiredGeneralFields.forEach(field => {
      const value = this.generalInfoFormGroup.get(field.key)?.value;
      if (!value) {
        missingFields.generalInfo.push(field.label);
      }
    });
    
    // Check selected imprints
    if (!this.selectedImprintIds || this.selectedImprintIds.length === 0) {
      missingFields.generalInfo.push('Program imprint(s)');
    }
    
    // Validation of step 2: Eligibility Criteria
    if (this.selectedFields.length === 0) {
      missingFields.eligibility.push('No eligibility criterion selected');
    } else {
      // Check the configuration of selected fields
      this.selectedFields.forEach(field => {
        const config = this.getFieldConfiguration(field._id);
        if (field.type === 'RANGE' && (!config || config.min === undefined || config.max === undefined)) {
          missingFields.eligibility.push(`Range values for "${field.name}" are not fully defined`);
        }
        if ((field.type === 'SELECT' || field.type === 'MULTI_SELECT') && 
            (!config || !config.selectedOptions || config.selectedOptions.length === 0)) {
          missingFields.eligibility.push(`No option selected for "${field.name}"`);
        }
      });
    }
    
    // Validation of step 3: Evaluation Criteria
    if (this.criteria.length === 0) {
      missingFields.assessment.push('No evaluation criterion defined');
    } else {
      // Check each criterion
      this.criteria.forEach((criterion, index) => {
        if (!criterion.title) {
          missingFields.assessment.push(`Criterion ${index + 1} has no title`);
        }
        if (!criterion.importanceId) {
          missingFields.assessment.push(`Importance not defined for "${criterion.title || 'Criterion ' + (index + 1)}"`);
        }
      });
    }
    
    // Validation of step 4: Program Phases
    if (!this.phases || this.phases.length === 0) {
      missingFields.phases.push('No phase defined for the program');
    } else {
      // Check each phase and its steps
      this.phases.forEach((phase, phaseIndex) => {
        if (!phase.startDate) {
          missingFields.phases.push(`Start date of phase ${phaseIndex + 1} (${phase.name}) not defined`);
        }
        if (!phase.endDate) {
          missingFields.phases.push(`End date of phase ${phaseIndex + 1} (${phase.name}) not defined`);
        }
        
        // Check dates of steps
        if (phase.steps && phase.steps.length > 0) {
          phase.steps.forEach((step, stepIndex) => {
            if (!(step as any).startDate) {
              missingFields.phases.push(`Start date of step ${stepIndex + 1} (${step.name}) of phase ${phase.name} not defined`);
            }
            if (!(step as any).endDate) {
              missingFields.phases.push(`End date of step ${stepIndex + 1} (${step.name}) of phase ${phase.name} not defined`);
            }
          });
        }
      });
    }
    
    // Check if all sections are valid
    const isValid = Object.values(missingFields).every(section => section.length === 0);
    
    return {
      isValid,
      missingFields
    };
  }

  /**
   * Display a formatted message of missing fields
   */
  displayMissingFieldsMessage(missingFields: any): void {
    let message = 'Please complete the following missing information before submitting :\n\n';
    
    if (missingFields.generalInfo.length > 0) {
      message += '1. General Information :\n';
      missingFields.generalInfo.forEach((field: string) => {
        message += `   - ${field}\n`;
      });
      message += '\n';
    }
    
    if (missingFields.eligibility.length > 0) {
      message += '2. Eligibility Criteria :\n';
      missingFields.eligibility.forEach((field: string) => {
        message += `   - ${field}\n`;
      });
      message += '\n';
    }
    
    if (missingFields.assessment.length > 0) {
      message += '3. Evaluation Criteria :\n';
      missingFields.assessment.forEach((field: string) => {
        message += `   - ${field}\n`;
      });
      message += '\n';
    }
    
    if (missingFields.phases.length > 0) {
      message += '4. Program Phases :\n';
      missingFields.phases.forEach((field: string) => {
        message += `   - ${field}\n`;
      });
    }
    
    alert(message);
  }

  submitProgram(): void {
    // Validate all program data
    const validation = this.validateProgramData();
    
    if (!validation.isValid) {
      // Display detailed message of missing fields
      this.displayMissingFieldsMessage(validation.missingFields);
      
      // Determine which step to redirect the user to (the first with missing data)
      if (validation.missingFields.generalInfo.length > 0) {
        this.currentStep = 1;
      } else if (validation.missingFields.eligibility.length > 0) {
        this.currentStep = 2;
      } else if (validation.missingFields.assessment.length > 0) {
        this.currentStep = 3;
      } else if (validation.missingFields.phases.length > 0) {
        this.currentStep = 4;
      }
      
      return;
    }
    
    // Create FormData object
    const formData = new FormData();
    
    // Add general information
    formData.append('generalInfo[name]', this.generalInfoFormGroup.get('name')?.value || '');
    formData.append('generalInfo[numberOfParticipants]', this.generalInfoFormGroup.get('numberOfParticipants')?.value || '0');
    formData.append('generalInfo[amount]', this.generalInfoFormGroup.get('amount')?.value || '0');
    formData.append('generalInfo[aim]', this.generalInfoFormGroup.get('generalObjectives')?.value || 'Financing');
    formData.append('generalInfo[acronym]', this.generalInfoFormGroup.get('acronym')?.value || '');
    formData.append('generalInfo[startDate]', this.formatDateForSubmission(this.generalInfoFormGroup.get('startDate')?.value));
    formData.append('generalInfo[endDate]', this.formatDateForSubmission(this.generalInfoFormGroup.get('endDate')?.value));
    formData.append('generalInfo[coordinatorName]', this.generalInfoFormGroup.get('coordinatorName')?.value || '');
    formData.append('generalInfo[description]', this.generalInfoFormGroup.get('description')?.value || '');
    formData.append('generalInfo[generalObjectives]', this.generalInfoFormGroup.get('generalObjectives')?.value || '');
    formData.append('generalInfo[institutionId]', localStorage.getItem('institutionId') || '');
    formData.append('generalInfo[projectManagerName]', this.generalInfoFormGroup.get('projectManagerName')?.value || '');
    formData.append('generalInfo[projectBeneficiaries]', this.generalInfoFormGroup.get('projectBeneficiaries')?.value || '');
    formData.append('generalInfo[executionLocation]', this.generalInfoFormGroup.get('executionLocation')?.value || '');
    formData.append('generalInfo[specificObjectives]', this.generalInfoFormGroup.get('specificObjectives')?.value || '');
    
    // Add imprint IDs
    this.selectedImprintIds.forEach((imprintId) => {
      formData.append('generalInfo[imprintIds][]', imprintId);
    });
    
    // Add logo if available
    if (this.selectedFile) {
      formData.append('logoProgram', this.selectedFile);
    }
    
    // Handle coordinator signature properly
    if (this.selectedSignatureFile) {
      // If a signature file was selected, add it
      formData.append('coordinatorSignature', this.selectedSignatureFile);
    } else {
      // If no signature file, check if there's a text value in the form
      const coordinatorSignatureText = this.generalInfoFormGroup.get('coordinatorSignature')?.value;
      if (coordinatorSignatureText) {
        // Create a simple text file for the signature
        const signatureBlob = new Blob([coordinatorSignatureText], { type: 'text/plain' });
        formData.append('coordinatorSignature', signatureBlob, 'signature.txt');
      } else {
        // Add an empty signature to avoid server errors
        const emptySignatureBlob = new Blob([''], { type: 'text/plain' });
        formData.append('coordinatorSignature', emptySignatureBlob, 'empty_signature.txt');
      }
    }
    
    // Add eligibility criteria with proper structure
    this.selectedFields.forEach((field, index) => {
      const config = this.getFieldConfiguration(field._id);
      const importanceId = this.getEligibilityFieldImportance(field._id);
      
      // Add required fields
      formData.append(`eligibilityCriteria[${index}][standardFieldId]`, field._id);
      
      // Add optionId (importance) if available
      if (importanceId) {
        formData.append(`eligibilityCriteria[${index}][optionId]`, importanceId);
      }
      
      formData.append(`eligibilityCriteria[${index}][name]`, field.name);
      formData.append(`eligibilityCriteria[${index}][description]`, field.description || field.name);
      
      // Add validation rules
      let ruleIndex = 0;
      
      // Add REQUIRED rule if necessary
      if (config?.isRequired) {
        formData.append(`eligibilityCriteria[${index}][validationRules][${ruleIndex}][type]`, 'REQUIRED');
        formData.append(`eligibilityCriteria[${index}][validationRules][${ruleIndex}][errorMessage]`, `The field "${field.name}" is required.`);
        ruleIndex++;
      }
      
      // Add specific rules according to the type
      if (field.type === 'RANGE' && config && (config.min !== undefined || config.max !== undefined)) {
        formData.append(`eligibilityCriteria[${index}][validationRules][${ruleIndex}][type]`, 'RANGE');
        formData.append(`eligibilityCriteria[${index}][validationRules][${ruleIndex}][min]`, config.min?.toString() || '0');
        formData.append(`eligibilityCriteria[${index}][validationRules][${ruleIndex}][max]`, config.max?.toString() || '100');
        formData.append(`eligibilityCriteria[${index}][validationRules][${ruleIndex}][errorMessage]`, `The value must be between ${config.min || 0} and ${config.max || 100}.`);
        ruleIndex++;
      }
      
      if ((field.type === 'SELECT' || field.type === 'MULTI_SELECT') && config?.selectedOptions?.length > 0) {
        formData.append(`eligibilityCriteria[${index}][validationRules][${ruleIndex}][type]`, 'IN_LIST');
        
        // Add each selected option as a separate value
        config.selectedOptions.forEach((option, optionIndex) => {
          formData.append(`eligibilityCriteria[${index}][validationRules][${ruleIndex}][values][${optionIndex}]`, option);
        });
        
        formData.append(`eligibilityCriteria[${index}][validationRules][${ruleIndex}][errorMessage]`, `The value must be among: ${config.selectedOptions.join(', ')}.`);
        ruleIndex++;
      }
    });
    
    // Add assessment criteria
    this.criteria.forEach((criterion, index) => {
      if (criterion.importanceId && criterion.title) {
        formData.append(`assessmentCriteria[${index}][optionId]`, criterion.importanceId);
        formData.append(`assessmentCriteria[${index}][description]`, criterion.title);
      }
    });
    
    // Add phases
    this.phases.forEach((phase, phaseIndex) => {
      formData.append(`phases[${phaseIndex}][phaseId]`, phase._id);
      formData.append(`phases[${phaseIndex}][startDate]`, this.formatDateForSubmission(phase.startDate));
      formData.append(`phases[${phaseIndex}][endDate]`, this.formatDateForSubmission(phase.endDate));
      
      // Add steps
      if (phase.steps && Array.isArray(phase.steps)) {
        phase.steps.forEach((step, stepIndex) => {
          formData.append(`phases[${phaseIndex}][steps][${stepIndex}][stepId]`, step._id);
          formData.append(`phases[${phaseIndex}][steps][${stepIndex}][startDate]`, this.formatDateForSubmission((step as any).startDate));
          formData.append(`phases[${phaseIndex}][steps][${stepIndex}][endDate]`, this.formatDateForSubmission((step as any).endDate));
        });
      }
    });
    

    
    // Call the service to submit the program with FormData
    this.programService.createProgramWithFormData(formData).subscribe({
      next: (response) => {
        this.showSuccessMessage();
        this.router.navigate(['/programs/list']);
      },
      error: (error) => {
        
        this.showErrorMessage(error.error?.message || error.message || 'An error occurred while creating the program.');
      }
    });
  }

  /**
   * Format date for submission (YYYY-MM-DD format)
   */
  private formatDateForSubmission(date: any): string {
    if (!date) return '';
    
    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) return '';
      
      // Format as YYYY-MM-DD
      const year = d.getFullYear();
      const month = ('0' + (d.getMonth() + 1)).slice(-2);
      const day = ('0' + d.getDate()).slice(-2);
      return `${year}-${month}-${day}`;
    } catch (error) {
      
      return '';
    }
  }

  // Functions to display success/error messages
  showSuccessMessage(): void {
    // Show overlay with congratulations message
    this.showSuccessOverlay = true;
    
    // Hide the overlay after 3 seconds
    setTimeout(() => {
      this.showSuccessOverlay = false;
    }, 3000);
  }

  showErrorMessage(message: string): void {
    // Create a lightweight error notification
    const errorMessageElement = document.createElement('div');
    errorMessageElement.textContent = message || this.translocoService.translate('CreateProgram.validation.error-message');
    errorMessageElement.style.cssText = 'position: fixed; top: 20px; right: 20px; background-color: #F44336; color: white; padding: 16px; border-radius: 4px; z-index: 1000; box-shadow: 0 2px 4px rgba(0,0,0,0.2);';
    
    document.body.appendChild(errorMessageElement);
    
    // Remove the message after 5 seconds
    setTimeout(() => {
      if (document.body.contains(errorMessageElement)) {
        document.body.removeChild(errorMessageElement);
      }
    }, 5000);
  }

  /**
   * Show congratulations message when completing a step
   */
  showStepCompletionMessage(completedStep: number): void {
    // Get the step name for the message
    const stepName = this.translocoService.translate(this.stepLabels[completedStep - 1]);
    const congratsMessage = this.translocoService.translate('CreateProgram.congratulations.step-completed', { stepName });
    
    // Create congratulations notification
    const congratsElement = document.createElement('div');
    congratsElement.innerHTML = `
      <div style="display: flex; align-items: center; margin-bottom: 8px;">
        <div style="font-size: 24px; margin-right: 8px;">🎉</div>
        <div style="font-weight: bold; font-size: 16px;">${this.translocoService.translate('CreateProgram.congratulations.title')}</div>
      </div>
      <div style="font-size: 14px;">${congratsMessage}</div>
      <div style="margin-top: 8px; font-size: 12px; opacity: 0.9;">${this.translocoService.translate('CreateProgram.congratulations.loading-next')}</div>
    `;
    
    congratsElement.style.cssText = `
      position: fixed; 
      top: 50%; 
      left: 50%; 
      transform: translate(-50%, -50%); 
      background: linear-gradient(135deg, #10B981, #059669); 
      color: white; 
      padding: 24px 32px; 
      border-radius: 12px; 
      z-index: 1001; 
      box-shadow: 0 10px 25px rgba(0,0,0,0.2); 
      text-align: center;
      max-width: 400px;
      animation: slideIn 0.3s ease-out;
    `;
    
    // Add CSS animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from {
          opacity: 0;
          transform: translate(-50%, -60%);
        }
        to {
          opacity: 1;
          transform: translate(-50%, -50%);
        }
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(congratsElement);
    
    // Remove the message after 1.3 seconds (slightly before step transition)
    setTimeout(() => {
      if (document.body.contains(congratsElement)) {
        congratsElement.style.animation = 'slideOut 0.2s ease-in forwards';
        setTimeout(() => {
          if (document.body.contains(congratsElement)) {
            document.body.removeChild(congratsElement);
          }
          if (document.head.contains(style)) {
            document.head.removeChild(style);
          }
        }, 200);
      }
    }, 1300);
    
    // Add slide out animation
    const slideOutStyle = document.createElement('style');
    slideOutStyle.textContent = `
      @keyframes slideOut {
        from {
          opacity: 1;
          transform: translate(-50%, -50%);
        }
        to {
          opacity: 0;
          transform: translate(-50%, -40%);
        }
      }
    `;
    document.head.appendChild(slideOutStyle);
  }

  /**
   * Configure a RANGE field with min and max values
   */
  configureRangeField(fieldId: string, min: number, max: number): void {
    if (!this.fieldConfigurations[fieldId]) {
      this.fieldConfigurations[fieldId] = {};
    }
    this.fieldConfigurations[fieldId].min = min;
    this.fieldConfigurations[fieldId].max = max;
  }

  /**
   * Configure a SELECT or MULTI_SELECT field with selected options
   */
  configureSelectField(fieldId: string, selectedOptions: string[]): void {
    if (!this.fieldConfigurations[fieldId]) {
      this.fieldConfigurations[fieldId] = {};
    }
    this.fieldConfigurations[fieldId].selectedOptions = selectedOptions;
  }

  /**
   * Mark a field as required or optional
   */
  setFieldRequired(fieldId: string, isRequired: boolean): void {
    if (!this.fieldConfigurations[fieldId]) {
      this.fieldConfigurations[fieldId] = {};
    }
    this.fieldConfigurations[fieldId].isRequired = isRequired;
  }

  /**
   * Get the current configuration of a field
   */
  getFieldConfiguration(fieldId: string): any {
    return this.fieldConfigurations[fieldId] || {};
  }

  /**
   * Handle selection changes in SELECT and MULTI_SELECT fields
   */
  onSelectOptionsChange(fieldId: string, event: any): void {
    const select = event.target;
    const selectedOptions = [];
    
    // Loop through all options to find selected ones
    for (let i = 0; i < select.options.length; i++) {
      const option = select.options[i];
      if (option.selected) {
        selectedOptions.push(option.value);
      }
    }
    
    // Configure the field with selected options
    this.configureSelectField(fieldId, selectedOptions);
  }

  /**
   * Tracking function (trackBy) to optimize option lists
   */
  trackByOptionId(index: number, option: any): string {
    return option._id || option.id || index.toString();
  }

  /**
   * Handle importance change for a criterion
   */
  onImportanceChange(criterionIndex: number, importanceId: string): void {
    // Force Angular change detection (if necessary)
    setTimeout(() => {
    }, 0);
  }

  /**
   * Get the color of an imprint from its ID
   */
  getImprintColor(imprintId: string): string {
    const imprint = this.imprints.find(imp => imp._id === imprintId);
    return imprint ? imprint.color || '#e5e7eb' : '#e5e7eb';
  }

  /**
   * Get the name of an imprint from its ID
   */
  getImprintName(imprintId: string): string {
    const imprint = this.imprints.find(imp => imp._id === imprintId);
    return imprint ? imprint.name : 'Unknown imprint';
  }

  /**
   * Return the appropriate CSS class for the importance badge
   */
  getImportanceBadgeClass(importanceId: string): string {
    const option = this.ImportanceOptions.find(opt => opt._id === importanceId);
    if (!option) return 'importance-moderately';

    // Determine the class based on position or value
    if (option.position === 'left') {
      return 'importance-not';
    } else if (option.position === 'center') {
      return 'importance-moderately';
    } else if (option.position === 'right') {
      // Additional distinction based on value for "important" options
      return option.value >= 6 ? 'importance-extremely' : 'importance-important';
    }

    // Fallback based on value if position is not defined
    if (option.value <= 3) return 'importance-not';
    if (option.value <= 4) return 'importance-slightly';
    if (option.value <= 5) return 'importance-moderately';
    if (option.value <= 6) return 'importance-important';
    return 'importance-extremely';
  }

  /**
   * Display a full preview of the data to be submitted
   */
  showSubmissionPreview(): void {
    // Synchronize all forms before displaying the preview
    this.syncForms();
    
    // Build the data object as for submission
    const programData = {
      generalInfo: {
        name: this.generalInfoFormGroup.get('name')?.value || '',
        aim: this.generalInfoFormGroup.get('generalObjectives')?.value || 'Financing',
        startDate: this.generalInfoFormGroup.get('startDate')?.value,
        endDate: this.generalInfoFormGroup.get('endDate')?.value,
        generalObjectives: this.generalInfoFormGroup.get('generalObjectives')?.value || '',
        institutionId: this.institutionId || localStorage.getItem('institutionId') || '',
        coordinatorName: this.generalInfoFormGroup.get('coordinatorName')?.value || '',
        projectManagerName: this.generalInfoFormGroup.get('projectManagerName')?.value || '',
        projectBeneficiaries: this.generalInfoFormGroup.get('projectBeneficiaries')?.value || '',
        executionLocation: this.generalInfoFormGroup.get('executionLocation')?.value || '',
        specificObjectives: this.generalInfoFormGroup.get('specificObjectives')?.value || '',
        acronym: this.generalInfoFormGroup.get('acronym')?.value || '',
        amount: Number(this.generalInfoFormGroup.get('amount')?.value) || 0,
        numberOfParticipants: Number(this.generalInfoFormGroup.get('numberOfParticipants')?.value) || 0,
        description: this.generalInfoFormGroup.get('description')?.value || '',
        imprintIds: this.selectedImprintIds
      },
      
      eligibilityCriteria: this.selectedFields.map(field => {
        const config = this.getFieldConfiguration(field._id);
        const rules = [];
        
        if (config?.isRequired) {
          rules.push({
            type: 'REQUIRED',
            value: true,
            errorMessage: `The field "${field.name}" is required.`
          });
        }
        
        if (field.type === 'RANGE' && config) {
          rules.push({
            type: 'RANGE',
            min: config.min || 0,
            max: config.max || 100,
            errorMessage: `The value must be between ${config.min || 0} and ${config.max || 100}.`
          });
        }
        
        if ((field.type === 'SELECT' || field.type === 'MULTI_SELECT') && config?.selectedOptions?.length > 0) {
          rules.push({
            type: 'IN_LIST',
            values: config.selectedOptions,
            errorMessage: `The value must be among: ${config.selectedOptions.join(', ')}.`
          });
        }
        
        return {
          fieldId: field._id,
          name: field.name,
          type: field.type,
          validationRules: rules
        };
      }),
      
      assessmentCriteria: this.criteria.map(criterion => ({
        title: criterion.title,
        optionId: criterion.importanceId
      })),
      
      phases: this.phases.map(phase => ({
        id: phase._id,
        name: phase.name,
        startDate: phase.startDate,
        endDate: phase.endDate,
        steps: Array.isArray(phase.steps) ? phase.steps.map(step => ({
          id: step._id,
          name: step.name,
          startDate: (step as any).startDate,
          endDate: (step as any).endDate
        })) : []
      }))
    };
    
    // Format the preview to be more readable
    let preview = 'Data to be submitted :\n\n';
    
    // General Information
    preview += '1. GENERAL INFORMATION\n';
    preview += `   - Name: ${programData.generalInfo.name}\n`;
    preview += `   - Acronym: ${programData.generalInfo.acronym}\n`;
    preview += `   - Objective: ${programData.generalInfo.generalObjectives}\n`;
    preview += `   - Coordinator: ${programData.generalInfo.coordinatorName}\n`;
    preview += `   - Amount: ${programData.generalInfo.amount} FCFA\n`;
    preview += `   - Participants: ${programData.generalInfo.numberOfParticipants}\n`;
    preview += `   - Start: ${this.formatDate(programData.generalInfo.startDate)}\n`;
    preview += `   - End: ${this.formatDate(programData.generalInfo.endDate)}\n`;
    preview += `   - Imprints: ${this.selectedImprintIds.length} selected\n\n`;
    
    // Eligibility Criteria
    preview += '2. ELIGIBILITY CRITERIA\n';
    if (programData.eligibilityCriteria.length === 0) {
      preview += '   No eligibility criterion defined\n\n';
    } else {
      programData.eligibilityCriteria.forEach((criterion, index) => {
        preview += `   ${index + 1}. ${criterion.name} (${criterion.type})\n`;
        criterion.validationRules.forEach(rule => {
          preview += `      - Rule: ${rule.type}`;
          if (rule.type === 'RANGE') {
            preview += ` (Min: ${rule.min}, Max: ${rule.max})`;
          } else if (rule.type === 'IN_LIST') {
            preview += ` (Values: ${rule.values.join(', ')})`;
          }
          preview += '\n';
        });
      });
      preview += '\n';
    }
    
    // Evaluation Criteria
    preview += '3. EVALUATION CRITERIA\n';
    if (programData.assessmentCriteria.length === 0) {
      preview += '   No evaluation criterion defined\n\n';
    } else {
      programData.assessmentCriteria.forEach((criterion, index) => {
        const importance = this.ImportanceOptions.find(opt => opt._id === criterion.optionId);
        preview += `   ${index + 1}. ${criterion.title} - Importance: ${importance ? importance.label : 'Not defined'}\n`;
      });
      preview += '\n';
    }
    
    // Phases
    preview += '4. PROGRAM PHASES\n';
    if (programData.phases.length === 0) {
      preview += '   No phase defined\n';
    } else {
      programData.phases.forEach((phase, phaseIndex) => {
        preview += `   Phase ${phaseIndex + 1}: ${phase.name}\n`;
        preview += `   Start: ${this.formatDate(phase.startDate)} - End: ${this.formatDate(phase.endDate)}\n`;
        
        if (phase.steps && phase.steps.length > 0) {
          preview += '   Steps:\n';
          phase.steps.forEach((step, stepIndex) => {
            preview += `      ${stepIndex + 1}. ${step.name}\n`;
            preview += `         Start: ${this.formatDate(step.startDate)} - End: ${this.formatDate(step.endDate)}\n`;
          });
        }
        preview += '\n';
      });
    }
    
    // Display the preview
    alert(preview);
  }

  /**
   * Utility function to format a date into a readable string
   */
  private formatDate(date: any): string {
    if (!date) return 'Not defined';
    
    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) return 'Invalid date';
      
      return d.toLocaleDateString('fr-FR', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
      });
    } catch (error) {
      return 'Invalid date';
    }
  }

  /**
   * Set the importance of a criterion and trigger the onImportanceChange function
   */
  setCriterionImportance(criterionIndex: number, importanceId: string): void {
    if (this.criteria[criterionIndex]) {
      this.criteria[criterionIndex].importanceId = importanceId;
      this.onImportanceChange(criterionIndex, importanceId);
    }
  }

  /**
   * Handle field value change and update its value
   */
  handleFieldChange(fieldId: string, value: any): void {
    if (!this.fieldConfigurations[fieldId]) {
      this.fieldConfigurations[fieldId] = {};
    }
    this.fieldConfigurations[fieldId].value = value;
  }

  /**
   * Update the value of a required field
   */
  updateRequiredField(fieldId: string, isRequired: boolean): void {
    if (!this.fieldConfigurations[fieldId]) {
      this.fieldConfigurations[fieldId] = {};
    }
    this.fieldConfigurations[fieldId].isRequired = isRequired;
  }

  /**
   * Save assessment criteria to the assessmentCriteriaFormGroup
   * This method checks that each criterion has a valid title and importance
   * and saves them in the format the system expects.
   */
  saveAssessmentCriteria(): void {
    this.isSavingCriteria = true;
    
    // Validate each criterion
    const isValid = this.criteria.every(criterion => 
      criterion.title && criterion.title.trim() !== '' && 
      criterion.importanceId && criterion.importanceId.trim() !== ''
    );

    if (!isValid) {
      this.isSavingCriteria = false;
      this.showErrorMessage(this.translocoService.translate('CreateProgram.validation.all-criteria-required'));
      return;
    }

    // Simulate API call delay for better UX
    setTimeout(() => {
      // Format criteria according to the expected format: { optionId, description }
      const formattedCriteria = this.criteria.map(criterion => ({
        optionId: criterion.importanceId,
        description: criterion.title
      }));

      // Save to the form group
      this.assessmentCriteriaFormGroup.patchValue({
        evaluationCriteria: formattedCriteria
      });

      this.isSavingCriteria = false;
      this.isAssessmentCriteriaSaved = true; // Mark as saved
      // Provide user feedback
      this.showSuccessMessage();
    }, 800);
  }

  /**
   * Set importance for an eligibility field
   */
  setEligibilityFieldImportance(fieldId: string, importanceId: string): void {
    this.eligibilityFieldImportance[fieldId] = importanceId;
    
    // Also store in field configuration for consistency
    if (!this.fieldConfigurations[fieldId]) {
      this.fieldConfigurations[fieldId] = {};
    }
    this.fieldConfigurations[fieldId].importanceId = importanceId;
  }

  /**
   * Get importance for an eligibility field
   */
  getEligibilityFieldImportance(fieldId: string): string {
    return this.eligibilityFieldImportance[fieldId] || '';
  }

  /**
   * Improved method to handle option selection for SELECT/MULTI_SELECT fields
   */
  toggleFieldOption(fieldId: string, option: string, isMultiSelect: boolean = false): void {
    if (!this.fieldConfigurations[fieldId]) {
      this.fieldConfigurations[fieldId] = {};
    }
    
    if (!this.fieldConfigurations[fieldId].selectedOptions) {
      this.fieldConfigurations[fieldId].selectedOptions = [];
    }
    
    const selectedOptions = this.fieldConfigurations[fieldId].selectedOptions;
    const index = selectedOptions.indexOf(option);
    
    if (isMultiSelect) {
      // For multi-select, toggle the option
      if (index === -1) {
        selectedOptions.push(option);
      } else {
        selectedOptions.splice(index, 1);
      }
    } else {
      // For single select, replace the selection
      if (index === -1) {
        this.fieldConfigurations[fieldId].selectedOptions = [option];
      } else {
        this.fieldConfigurations[fieldId].selectedOptions = [];
      }
    }
  }

  /**
   * Check if an option is selected for a field
   */
  isOptionSelected(fieldId: string, option: string): boolean {
    const config = this.getFieldConfiguration(fieldId);
    return config?.selectedOptions?.includes(option) || false;
  }

  // Date change handlers
  onStartDateChange(event: any): void {
    this.generalInfoFormGroup.updateValueAndValidity();
  }

  onEndDateChange(event: any): void {
    this.generalInfoFormGroup.updateValueAndValidity();
  }

  // Location search methods - fully dynamic using real APIs
  onLocationSearch(event: any): void {
    const query = event.target.value.trim();
    if (query.length < 3) {
      this.locationSuggestions = [];
      return;
    }

    // Debounce search to avoid too many API calls
    setTimeout(() => {
      if (this.locationSearchQuery === query) {
        this.searchLocations(query);
      }
    }, 500);
  }

  private searchLocations(query: string): void {
    this.loadingLocation = true;
    
    // Use Nominatim API (OpenStreetMap) for fully dynamic geocoding
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=10&addressdetails=1&accept-language=fr`;
    
    this.http.get(url).subscribe({
      next: (response: any[]) => {
        this.loadingLocation = false;
        this.locationSuggestions = this.formatLocationSuggestions(response);
      },
      error: (error) => {
        this.loadingLocation = false;
        
        this.locationSuggestions = [];
        this.showErrorMessage(this.translocoService.translate('CreateProgram.errors.location-search'));
      }
    });
  }

  private formatLocationSuggestions(nominatimResults: any[]): any[] {
    return nominatimResults
      .map(result => {
        const address = result.address || {};
        return {
          city: address.city || address.town || address.village || address.hamlet || address.municipality || result.name,
          principalSubdivision: address.state || address.region || address.county || address.province || '',
          countryName: address.country || '',
          latitude: parseFloat(result.lat),
          longitude: parseFloat(result.lon),
          displayName: result.display_name,
          type: result.type || 'location',
          importance: result.importance || 0,
          placeId: result.place_id
        };
      })
      .filter(location => location.city && location.countryName) // Only keep valid results
      .sort((a, b) => b.importance - a.importance) // Sort by importance
      .slice(0, 8); // Limit to 8 results
  }

  selectLocation(location: any): void {
    this.selectedLocation = location;
    this.locationSearchQuery = `${location.city}, ${location.principalSubdivision}, ${location.countryName}`;
    this.locationSuggestions = [];
    
    // Update the form control
    this.generalInfoFormGroup.patchValue({
      executionLocation: `${location.city}, ${location.principalSubdivision}, ${location.countryName}`
    });
  }

  clearSelectedLocation(): void {
    this.selectedLocation = null;
    this.locationSearchQuery = '';
    this.locationSuggestions = [];
    
    // Clear the form control
    this.generalInfoFormGroup.patchValue({
      executionLocation: ''
    });
  }

  getCurrentLocation(): void {
    this.loadingLocation = true;
    this.isGettingCurrentLocation = true;
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          this.reverseGeocode(lat, lng);
        },
        (error) => {
          this.loadingLocation = false;
          this.isGettingCurrentLocation = false;
          this.showErrorMessage(this.translocoService.translate('CreateProgram.errors.geolocation-unavailable'));
        }
      );
    } else {
      this.loadingLocation = false;
      this.isGettingCurrentLocation = false;
      this.showErrorMessage(this.translocoService.translate('CreateProgram.errors.geolocation-unsupported'));
    }
  }

  private reverseGeocode(lat: number, lng: number): void {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=fr`;
    
    this.http.get(url).subscribe({
      next: (response: any) => {
        this.loadingLocation = false;
        this.isGettingCurrentLocation = false;
        const location = {
          city: response.city || response.locality || 'Unknown City',
          principalSubdivision: response.principalSubdivision || 'Unknown Region',
          countryName: response.countryName || 'Unknown Country',
          latitude: lat,
          longitude: lng
        };
        this.selectLocation(location);
      },
      error: (error) => {
        this.loadingLocation = false;
        this.isGettingCurrentLocation = false;
        this.showErrorMessage(this.translocoService.translate('CreateProgram.errors.location-retrieval'));
      }
    });
  }

  /**
   * Initialize eligibility criteria section with loading states
   */
  initializeEligibilityCriteria(): void {
    this.isLoadingEligibilityCriteria = true;
    this.isLoadingCriteriaList = true;
    this.isLoadingImportanceOptions = true;
    
    // Initialize filtered fields when standardFields are available
    setTimeout(() => {
      this.filteredGeneralInformationFields = [...this.generalInformationFields];
      this.isLoadingEligibilityCriteria = false;
      this.isLoadingCriteriaList = false;
      this.isLoadingImportanceOptions = false;
    }, 800);
  }

  /**
   * Handle criteria search with debouncing
   */
  onCriteriaSearch(event: any): void {
    const query = event.target.value.toLowerCase().trim();
    this.criteriaSearchQuery = query;
    
    if (query.length >= 1) {
      this.isSearchingCriteria = true;
      
      // Simulate search delay for better UX
      setTimeout(() => {
        this.filteredGeneralInformationFields = this.generalInformationFields.filter(field => 
          field.name.toLowerCase().includes(query) ||
          (field.description && field.description.toLowerCase().includes(query)) ||
          (field.type && field.type.toLowerCase().includes(query))
        );
        this.isSearchingCriteria = false;
      }, 300);
    } else {
      this.filteredGeneralInformationFields = [...this.generalInformationFields];
      this.isSearchingCriteria = false;
    }
  }

  // Phase management methods
  addPhase(): void {
    this.isAddingPhase = true;
    
    // Create a new phase with default values
    const newPhase = {
      _id: `temp-phase-${Date.now()}`,
      name: `Phase ${this.phases.length + 1}`,
      startDate: null,
      endDate: null,
      startDateError: null,
      endDateError: null,
      steps: [{
        _id: `temp-step-${Date.now()}`,
        name: 'Étape 1',
        phaseId: `temp-phase-${Date.now()}`,
        startDate: null,
        endDate: null,
        startDateError: null,
        endDateError: null
      }]
    };
    
    this.phases.push(newPhase);
    this.isAddingPhase = false;
  }

  removePhase(phaseIndex: number): void {
    this.phases.splice(phaseIndex, 1);
    this.validateDateSequence();
  }

  addStepToPhase(phaseIndex: number): void {
    const phase = this.phases[phaseIndex];
    const stepCount = phase.steps.length;
    
    const newStep = {
      _id: `temp-step-${Date.now()}`,
      name: `Étape ${stepCount + 1}`,
      phaseId: phase._id,
      startDate: null,
      endDate: null,
      startDateError: null,
      endDateError: null
    };
    
    phase.steps.push(newStep);
  }

  removeStepFromPhase(phaseIndex: number, stepIndex: number): void {
    this.phases[phaseIndex].steps.splice(stepIndex, 1);
  }

  updatePhaseName(phaseIndex: number, name: string): void {
    this.phases[phaseIndex].name = name;
  }

  updateStepName(phaseIndex: number, stepIndex: number, name: string): void {
    this.phases[phaseIndex].steps[stepIndex].name = name;
  }

  validateAndSavePhases(): void {
    this.isSavingPhases = true;
    
    // Validate all dates before saving
    this.validateDateSequence();
    
    if (!this.hasDateValidationErrors()) {
      // Save phases logic here
      setTimeout(() => {
        this.isSavingPhases = false;
        
      }, 1000);
    } else {
      this.isSavingPhases = false;
      
    }
  }

  validateDateSequence(): void {
    // Clear all errors first
    this.phases.forEach((phase: any) => {
      phase.startDateError = null;
      phase.endDateError = null;
      phase.steps.forEach((step: any) => {
        step.startDateError = null;
        step.endDateError = null;
      });
    });

    // Validate phase sequence
    for (let i = 0; i < this.phases.length; i++) {
      const phase = this.phases[i];
      
      // Validate against previous phase
      if (i > 0) {
        const previousPhase = this.phases[i - 1];
        if (phase.startDate && previousPhase.endDate && new Date(phase.startDate) < new Date(previousPhase.endDate)) {
          phase.startDateError = this.translocoService.translate('CreateProgram.errors.phase-date-sequence');
        }
      }
      
      // Validate step sequence within phase
      for (let j = 0; j < phase.steps.length; j++) {
        const step = phase.steps[j];
        
        // Validate against previous step
        if (j > 0) {
          const previousStep = phase.steps[j - 1];
          if (step.startDate && previousStep.endDate && new Date(step.startDate) < new Date(previousStep.endDate)) {
            step.startDateError = this.translocoService.translate('CreateProgram.errors.step-date-sequence');
          }
        }
      }
    }
  }

  hasDateValidationErrors(): boolean {
    return this.phases.some(phase => 
      phase.startDateError || phase.endDateError ||
      phase.steps.some(step => step.startDateError || step.endDateError)
    );
  }

  getMinDateForPhase(phaseIndex: number, field: 'start' | 'end'): string {
    if (field === 'start') {
      if (phaseIndex === 0) {
        const programStartDate = this.generalInfoFormGroup.get('startDate')?.value;
        return programStartDate ? this.formatDateForInput(programStartDate) : '';
      } else {
        const previousPhase = this.phases[phaseIndex - 1];
        return previousPhase?.endDate ? this.formatDateForInput(previousPhase.endDate) : '';
      }
    } else {
      const currentPhase = this.phases[phaseIndex];
      return currentPhase?.startDate ? this.formatDateForInput(currentPhase.startDate) : '';
    }
  }

  getMaxDateForPhase(phaseIndex: number, field: 'start' | 'end'): string {
    if (field === 'end') {
      if (phaseIndex === this.phases.length - 1) {
        const programEndDate = this.generalInfoFormGroup.get('endDate')?.value;
        return programEndDate ? this.formatDateForInput(programEndDate) : '';
      } else {
        const nextPhase = this.phases[phaseIndex + 1];
        return nextPhase?.startDate ? this.formatDateForInput(nextPhase.startDate) : '';
      }
    } else {
      const currentPhase = this.phases[phaseIndex];
      return currentPhase?.endDate ? this.formatDateForInput(currentPhase.endDate) : '';
    }
  }

  getMinDateForStep(phaseIndex: number, stepIndex: number, field: 'start' | 'end'): string {
    const currentPhase = this.phases[phaseIndex];
    
    if (field === 'start') {
      if (stepIndex === 0) {
        return currentPhase?.startDate ? this.formatDateForInput(currentPhase.startDate) : '';
      } else {
        const previousStep = currentPhase.steps[stepIndex - 1];
        return previousStep?.endDate ? this.formatDateForInput(previousStep.endDate) : '';
      }
    } else {
      const currentStep = currentPhase.steps[stepIndex];
      return currentStep?.startDate ? this.formatDateForInput(currentStep.startDate) : '';
    }
  }

  getMaxDateForStep(phaseIndex: number, stepIndex: number, field: 'start' | 'end'): string {
    const currentPhase = this.phases[phaseIndex];
    
    if (field === 'end') {
      if (stepIndex === currentPhase.steps.length - 1) {
        return currentPhase?.endDate ? this.formatDateForInput(currentPhase.endDate) : '';
      } else {
        const nextStep = currentPhase.steps[stepIndex + 1];
        return nextStep?.startDate ? this.formatDateForInput(nextStep.startDate) : '';
      }
    } else {
      return currentPhase?.endDate ? this.formatDateForInput(currentPhase.endDate) : '';
    }
  }

  trackPhaseByIndex(index: number, phase: any): any {
    return phase._id || index;
  }

  trackStepByIndex(index: number, step: any): any {
    return step._id || index;
  }

  // =====================================
  // SUMMARY LOADING METHODS
  // =====================================

  /**
   * Load summary data with proper loading states
   */
  loadSummaryData(): void {
    this.isLoadingSummary = true;
    
    // Simulate loading with proper timing
    setTimeout(() => {
      this.loadGeneralInfoData();
    }, 300);
    
    setTimeout(() => {
      this.isLoadingSummary = false;
    }, 800);
  }

  /**
   * Load general information section data
   */
  private loadGeneralInfoData(): void {
    this.isLoadingGeneralInfo = true;
    
    // Simulate API call delay
    setTimeout(() => {
      this.isLoadingGeneralInfo = false;
    }, 600);
  }

  /**
   * Reset all summary loading states
   */
  private resetSummaryLoadingStates(): void {
    this.isLoadingSummary = false;
    this.isLoadingGeneralInfo = false;
    this.isLoadingEligibilityCriteria = false;
    this.isLoadingAssessmentCriteria = false;
    this.isLoadingPhases = false;
  }

  /**
   * Simulate loading states for better UX
   */
  private simulateLoadingSequence(): void {
    // Start with general loading
    this.isLoadingSummary = true;
    
    // Load sections sequentially for better UX
    setTimeout(() => {
      this.isLoadingGeneralInfo = true;
    }, 200);
    
    setTimeout(() => {
      this.isLoadingGeneralInfo = false;
      this.isLoadingEligibilityCriteria = true;
    }, 800);
    
    setTimeout(() => {
      this.isLoadingEligibilityCriteria = false;
      this.isLoadingAssessmentCriteria = true;
    }, 1200);
    
    setTimeout(() => {
      this.isLoadingAssessmentCriteria = false;
      this.isLoadingPhases = true;
    }, 1600);
    
    setTimeout(() => {
      this.isLoadingPhases = false;
      this.isLoadingSummary = false;
    }, 2000);
  }

  // Check if a phase has all dates filled (including all steps)
  isPhaseCompletelyFilled(phase: any): boolean {
    if (!phase.startDate || !phase.endDate) {
      return false;
    }
    
    if (!phase.steps || phase.steps.length === 0) {
      return true; // Phase without steps is complete if phase dates are filled
    }
    
    return phase.steps.every((step: any) => step.startDate && step.endDate);
  }
}