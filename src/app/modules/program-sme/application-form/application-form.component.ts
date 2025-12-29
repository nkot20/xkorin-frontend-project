import { Component, Inject, OnInit, OnDestroy, ViewChild, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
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
import { Program, ProgramDetails } from 'app/core/program-sme/program-sme.types';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApplicationPayload, CandidatureDetail } from 'app/core/program-application/program-application.types';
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
  // getter usagerId
  get currentUserOrganisationId(): string {
    return this.authService.userOrganisationId;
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
    public data: {
      program: Program;
      programDetails: ProgramDetails | null;
      viewMode?: boolean;
      candidatureDetail?: CandidatureDetail;
    }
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
    this.projectSelectionForm.get('projectOption')?.valueChanges.subscribe((value) => {
      this.onProjectOptionChange({ value });
    });

    // Subscribe to the service state to monitor changes
    this.programSmeService.programState$.pipe(takeUntil(this.destroy$)).subscribe((state) => {
      // update local proprieties
      this.submitting = state.applicationSubmitting;
      this.applicationSuccess = state.applicationSuccess;
      this.applicationError = state.applicationError;

      // Handle success - just set the data, don't open another modal
      if (state.applicationSuccess) {
        this.eligibilityPercentage = state.applicationResponse?.data?.eligibilityPercentage || 0;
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
        const errorInfo = this.errorHandlingService.processError(state.error);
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

          // Rebuild form with pre-filled values if criteria are already loaded
          if (this.eligibilityCriteria.length > 0) {
            this.buildDynamicForm();
          }
        },
        error: (error) => {
          // Silent fail - form will work without pre-filling
        },
      });
  }

  loadEligibilityCriteria(): void {
    const programId = this.data.program._id || this.data.program.id;
    if (!programId) {
      const errorMessage = 'Program ID not available';
      const errorInfo = this.errorHandlingService.processError(errorMessage);
      this.criteriaLoadingError = errorInfo.message;
      this.showErrorPopup(errorMessage);
      return;
    }

    this.criteriaLoadingError = null;
    this.programSmeService.getEligibilityCriteria(programId, this.currentUserOrganisationId);
  }

  loadUserProjects(): void {
    // Clear any previous error
    this.projectsLoadingError = null;

    // Use the existing project service to load projects
    this.projectsService.getUserProjects(this.currentUserOrganisationId);

    // Subscribe to the service's observables
    this.projectsService.projects$.pipe(takeUntil(this.destroy$)).subscribe({
      next: (projects) => {
        this.userProjects = projects;
        this.projectsLoadingError = null; // Clear error on success
      },
      error: (error) => {
        const errorInfo = this.errorHandlingService.processError(error);
        this.projectsLoadingError = errorInfo.message;
        this.showErrorPopup(error);
      },
    });

    this.projectsService.loading$.pipe(takeUntil(this.destroy$)).subscribe((loading) => {
      // Additional update of project loading status
      if (loading) {
        this.isLoading = true;
      }
    });
  }

  // Method to check if step 1 can be proceeded (criteria loaded successfully)
  canProceedFromStep1(): boolean {
    return (
      this.criteriaForm.valid && !this.criteriaLoadingError && this.eligibilityCriteria.length > 0
    );
  }

  /**
   * Map user data to criterion field name to get pre-filled value
   */
  private getPreFilledValue(criterion: Criterion): string {
    if (!this.userCompleteData) {
      return '';
    }

    // Backend pre-filled value takes priority
    if (criterion.isPreFilled && criterion.userValue) {
      return criterion.userValue;
    }

    const fieldName = this.getCriterionFieldName(criterion);
    const displayName = this.getCriterionDisplayName(criterion);
    const fieldType = this.getCriterionFieldType(criterion);

    // Handle date fields
    if (fieldType === 'DATE') {
      const dateValue = this.getDateFieldValue(fieldName, displayName);
      if (dateValue) {
        return new Date(dateValue).toISOString().split('T')[0];
      }
      return '';
    }

    // Try exact match first
    const exactMatch = this.getExactFieldMatch(fieldName, displayName);
    if (exactMatch) {
      return exactMatch;
    }

    // Try normalized fuzzy match
    const fuzzyMatch = this.getFuzzyFieldMatch(fieldName, displayName);
    if (fuzzyMatch) {
      return fuzzyMatch;
    }

    return '';
  }

  private getDateFieldValue(fieldName: string, displayName: string): string | null {
    const normalized = this.normalizeString(fieldName + ' ' + displayName);

    if (
      normalized.includes('incorporation') ||
      normalized.includes('creation') ||
      normalized.includes('fondation')
    ) {
      return (
        this.userCompleteData.organization?.foundingDate ||
        this.userCompleteData.organization?.incorporationDate ||
        null
      );
    }

    return null;
  }

  // Helper method for exact field matching
  private getExactFieldMatch(fieldName: string, displayName: string): string {
    const user = this.userCompleteData.user;
    const organization = this.userCompleteData.organization;
    const userOrg = this.userCompleteData.userOrganisation;
    const profil = user?.profil_id?.[0];

    // Build comprehensive field mapping
    const fieldMap: { [key: string]: string } = {
      // User fields
      name: user?.name || '',
      email: user?.email || '',
      gender: user?.gender || '',
      Gender: user?.gender || '',
      Sexe: user?.gender || '',
      sexe: user?.gender || '',
      mobile_no: user?.mobile_no || '',
      country_code: user?.country_code || '',

      // Organization fields - French
      "Nom de l'entreprise": organization?.legalName || organization?.commercialName || '',
      'Raison sociale': organization?.legalName || '',
      'Nom commercial': organization?.commercialName || '',
      Sigle: organization?.acronym || '',
      Téléphone: organization?.phone || '',
      Telephone: organization?.phone || '',
      'Site web': organization?.websiteUrl || '',
      Description: organization?.description || '',
      "Numéro d'enregistrement": organization?.registrationNumber || '',
      'Identifiant fiscal': organization?.taxId || '',

      // Organization fields - English
      'Legal Name': organization?.legalName || '',
      'Commercial Name': organization?.commercialName || '',
      Acronym: organization?.acronym || '',
      Phone: organization?.phone || '',
      Website: organization?.websiteUrl || '',
      'Registration Number': organization?.registrationNumber || '',
      'Tax ID': organization?.taxId || '',

      // Address fields - French
      Rue: organization?.address?.street || organization?.address?.rue || '',
      Ville: organization?.address?.city || '',
      État: organization?.address?.state || '',
      Etat: organization?.address?.state || '',
      Pays: organization?.address?.country || '',
      'Code postal': organization?.address?.postalCode || organization?.address?.postcode || '',

      // Address fields - English
      Street: organization?.address?.street || organization?.address?.rue || '',
      City: organization?.address?.city || '',
      State: organization?.address?.state || '',
      Country: organization?.address?.country || '',
      'Postal Code': organization?.address?.postalCode || organization?.address?.postcode || '',

      // Profile and function
      profil: profil?.en || profil?.fr || '',
      Profil: profil?.en || profil?.fr || '',
      Profile: profil?.en || profil?.fr || '',
      Fonction: userOrg?.function || '',
      Function: userOrg?.function || '',
      Rôle: userOrg?.role || '',
      Role: userOrg?.role || '',
    };

    // Try fieldName first, then displayName
    return fieldMap[fieldName] || fieldMap[displayName] || '';
  }

  // Helper method for fuzzy field matching using normalized strings
  private getFuzzyFieldMatch(fieldName: string, displayName: string): string {
    const user = this.userCompleteData.user;
    const organization = this.userCompleteData.organization;
    const userOrg = this.userCompleteData.userOrganisation;

    const normalizedField = this.normalizeString(fieldName);
    const normalizedDisplay = this.normalizeString(displayName);
    const combined = normalizedField + ' ' + normalizedDisplay;

    // Gender patterns
    if (combined.includes('gender') || combined.includes('sexe')) {
      return user?.gender || '';
    }

    // Name patterns
    if (combined.includes('nom') || combined.includes('name')) {
      if (
        combined.includes('entreprise') ||
        combined.includes('company') ||
        combined.includes('organization')
      ) {
        return organization?.legalName || organization?.commercialName || '';
      }
      if (combined.includes('commercial')) {
        return organization?.commercialName || '';
      }
      if (
        combined.includes('legal') ||
        combined.includes('raison') ||
        combined.includes('sociale')
      ) {
        return organization?.legalName || '';
      }
      return user?.name || '';
    }

    // Email patterns
    if (combined.includes('email') || combined.includes('courriel')) {
      return organization?.email || user?.email || '';
    }

    // Phone patterns
    if (combined.includes('phone') || combined.includes('telephone') || combined.includes('tel')) {
      return organization?.phone || user?.mobile_no || '';
    }

    // Address patterns
    if (combined.includes('rue') || combined.includes('street') || combined.includes('address')) {
      return organization?.address?.street || organization?.address?.rue || '';
    }
    if (combined.includes('ville') || combined.includes('city')) {
      return organization?.address?.city || '';
    }
    if (combined.includes('etat') || combined.includes('state') || combined.includes('province')) {
      return organization?.address?.state || '';
    }
    if (combined.includes('pays') || combined.includes('country')) {
      return organization?.address?.country || '';
    }
    if (combined.includes('postal') || combined.includes('zip') || combined.includes('postcode')) {
      return organization?.address?.postalCode || organization?.address?.postcode || '';
    }

    // Organization info patterns
    if (combined.includes('sigle') || combined.includes('acronym')) {
      return organization?.acronym || '';
    }
    if (combined.includes('site') || combined.includes('website') || combined.includes('web')) {
      return organization?.websiteUrl || '';
    }
    if (combined.includes('description')) {
      return organization?.description || '';
    }
    if (combined.includes('enregistrement') || combined.includes('registration')) {
      return organization?.registrationNumber || '';
    }
    if (combined.includes('fiscal') || combined.includes('tax')) {
      return organization?.taxId || '';
    }

    // Profile and function patterns
    if (combined.includes('profil') || combined.includes('profile')) {
      const profil = user?.profil_id?.[0];
      return profil?.en || profil?.fr || '';
    }
    if (
      combined.includes('fonction') ||
      combined.includes('function') ||
      combined.includes('position')
    ) {
      return userOrg?.function || '';
    }
    if (combined.includes('role')) {
      return userOrg?.role || '';
    }

    return '';
  }

  // Helper method to normalize strings for comparison (remove accents, lowercase, trim)
  private normalizeString(str: string): string {
    if (!str) return '';

    return str
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
      .replace(/[^\w\s]/g, ''); // Remove special characters
  }

  /**
   * Get error message with English fallback
   */
  getErrorMessage(rule: any, fallbackMessage: string): string {
    // If error message exists and is in English (no French characters), use it
    if (rule.errorMessage && !/[àâäéèêëîïôöùûüÿç]/i.test(rule.errorMessage)) {
      return rule.errorMessage;
    }
    // Otherwise use English fallback
    return fallbackMessage;
  }

  // Update buildDynamicForm to ensure it's called after user data is loaded
  buildDynamicForm(): void {
    this.criteriaForm = this.fb.group({});

    this.eligibilityCriteria.forEach((criterion) => {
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

      const preFilledValue = this.getPreFilledValue(criterion);
      const fieldName = this.getCriterionFieldName(criterion);

      this.criteriaForm.addControl(fieldName, this.fb.control(preFilledValue, validators));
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
      this.projectSelectionForm.get('selectedProject')?.updateValueAndValidity();
      this.projectSelectionForm.get('selectedProject')?.setValue('');
    } else {
      // Enable existing project selection
      this.projectSelectionForm.get('selectedProject')?.setValidators([Validators.required]);
      this.projectSelectionForm.get('selectedProject')?.updateValueAndValidity();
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
          Object.keys(this.projectSelectionForm.controls).forEach((key) => {
            this.projectSelectionForm.get(key)?.markAsTouched();
          });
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
        projectId = this.projectSelectionForm.get('selectedProject')?.value;

        // For existing projects, get the financing needs from the project details
        const selectedProject = this.userProjects.find((p) => p._id === projectId);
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
        .submitApplication(programId, this.currentUserId, payload)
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
              const errorMessage = 'Project ID not available in the response';
              const errorInfo = this.errorHandlingService.processError(errorMessage);
              reject(errorInfo.message);
            }
          },
          error: (error) => {
            const errorInfo = this.errorHandlingService.processError(error);
            reject(errorInfo.message);
          },
        });
    });
  }

  // Method to check if a field is required
  isFieldRequired(fieldName: string): boolean {
    const criterion = this.eligibilityCriteria.find(
      (c) => this.getCriterionFieldName(c) === fieldName
    );
    return criterion?.validationRules.some((rule) => rule.type === 'REQUIRED') || false;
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

  // Helper method to get options for a criterion
  getCriterionOptions(criterion: Criterion): string[] {
    // For SELECT fields, provide general options without revealing specific criteria
    if (this.getCriterionFieldType(criterion) === 'SELECT') {
      // Look for IN_LIST rule for general options
      const inListRule = criterion.validationRules.find((r) => r.type === 'IN_LIST');
      if (inListRule && inListRule.values) {
        return inListRule.values;
      }

      // For Gender fields, provide common gender options
      const fieldName = this.getCriterionFieldName(criterion).toLowerCase();
      const displayName = this.getCriterionDisplayName(criterion).toLowerCase();

      if (
        fieldName.includes('gender') ||
        fieldName.includes('sexe') ||
        displayName.includes('gender') ||
        displayName.includes('sexe')
      ) {
        return ['Male', 'Female'];
      }

      // For Activity Sector or similar fields, provide common options
      if (fieldName.includes('activity') || fieldName.includes('sector')) {
        return [
          'Industry',
          'Agriculture',
          'Services',
          'Technology',
          'Healthcare',
          'Education',
          'Finance',
          'Manufacturing',
          'Construction',
          'Other',
        ];
      }

      // For other select fields, provide generic options
      return ['Option 1', 'Option 2', 'Option 3', 'Other'];
    }

    // Fallback to legacy options
    return criterion.options || [];
  }

  // Helper method to get field name for a criterion
  getCriterionFieldName(criterion: Criterion): string {
    return criterion.field?.name || criterion.fieldName || `field_${criterion.id}`;
  }

  // Helper method to get display name for a criterion
  getCriterionDisplayName(criterion: Criterion): string {
    return criterion.field?.label || criterion.displayName || criterion.field?.name || '';
  }

  // Helper method to get description for a criterion
  getCriterionDescription(criterion: Criterion): string {
    return criterion.field?.description || criterion.description || '';
  }

  // Helper method to get field type for a criterion
  getCriterionFieldType(criterion: Criterion): string {
    return criterion.field?.type || criterion.field?.dataType || criterion.type || 'TEXT';
  }
}
