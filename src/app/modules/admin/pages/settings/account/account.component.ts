import { TextFieldModule } from '@angular/cdk/text-field';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  ViewEncapsulation,
  OnDestroy,
} from '@angular/core';
import {
  AbstractControl,
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { NgForOf, NgIf } from '@angular/common';
import { UserService } from '../../../../../core/user/user.service';
import { ProfilService } from '../../../../../core/profil/profil.service';
import { NavigationService } from '../../../../../core/navigation/navigation.service';
import { QuizService } from '../../../../../core/quiz/quiz.service';
import { ProfileCompletionGuardService } from '../../../../../core/guards/profile-completion-guard.service';
import { catchError, Subject, take, takeUntil, finalize, timeout } from 'rxjs';
import { User } from '../../../../../core/user/user.types';
import { Profil, ProfilResponse, ProfilSubcategory } from '../../../../../core/profil/profil.types';
import { ToastrService } from 'ngx-toastr';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { ErrorHandlingService, ErrorInfo } from '../../../../../core/error/error-handling.service';
import { FirstActionGuideModalComponent } from '../../../../shared/first-action-guide-modal/first-action-guide-modal.component';
import { PageErrorComponent } from '../../../../shared/page-error/page-error.component';

interface UserData {
  user: User;
  organization?: any;
  userOrganisation?: any;
  profil?: Profil | null;
  subCategory?: ProfilSubcategory | null;
}

@Component({
  selector: 'settings-account',
  templateUrl: './account.component.html',
  styleUrls: ['./account.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    TextFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    NgForOf,
    NgIf,
    MatProgressSpinnerModule,
    PageErrorComponent,
  ],
})
export class SettingsAccountComponent implements OnInit, OnDestroy {
  // Form
  accountForm: UntypedFormGroup;

  // Data
  userData: UserData | null = null;
  avatarPreview: string | ArrayBuffer | null = null;
  avatarFile: File | null = null;
  profils: ProfilResponse[] = [];
  profilsLoading = false;

  // Loading states
  isLoading = false;
  isSaving = false;

  // Role-based properties
  isInstitutionUser = false;
  isPMEUser = false;
  currentUserRole: number | null = null;

  // Error handling
  errorInfo: ErrorInfo | null = null;

  // Max date for founding date
  maxDate: Date = new Date();

  // Unsubscribe subject
  private readonly _unsubscribeAll: Subject<any> = new Subject<any>();

  constructor(
    private readonly _formBuilder: UntypedFormBuilder,
    private readonly _userService: UserService,
    private readonly _profilService: ProfilService,
    private readonly _navigationService: NavigationService,
    private readonly _changeDetectorRef: ChangeDetectorRef,
    private readonly _toastr: ToastrService,
    private readonly _errorHandlingService: ErrorHandlingService,
    private readonly _quizService: QuizService,
    private readonly _dialog: MatDialog,
    private readonly _profileCompletionGuardService: ProfileCompletionGuardService
  ) {
    this.initializeForm();
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Lifecycle hooks
  // -----------------------------------------------------------------------------------------------------

  ngOnInit(): void {
    this.loadUserData();

    // Add beforeunload listener to warn about unsaved changes
    window.addEventListener('beforeunload', this.beforeUnloadHandler.bind(this));
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(undefined);
    this._unsubscribeAll.complete();

    // Remove beforeunload listener
    window.removeEventListener('beforeunload', this.beforeUnloadHandler.bind(this));
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * Submit form
   */
  onSubmit(): void {
    // Check if profil is selected (custom validation)
    if (!this.accountForm.get('user.profil')?.value) {
      this._toastr.error('Please select a profile');
      return;
    }

    // Check if form is valid and user data exists
    if (!this.accountForm.valid) {
      this._toastr.warning('Please fill in all required fields correctly.');
      this.accountForm.markAllAsTouched();
      return;
    }

    // Resolve userId robustly: prefer _id, then id, then localStorage
    const resolvedUserId =
      (this.userData?.user as any)?._id ||
      this.userData?.user?.id ||
      localStorage.getItem('userId');

    if (!resolvedUserId) {
      this._toastr.error('User information not available. Please refresh the page.');
      return;
    }

    // Check if form has been modified
    if (this.accountForm.pristine) {
      this._toastr.info('No changes to save.');
      return;
    }

    this.isSaving = true;
    this.errorInfo = null;
    this._changeDetectorRef.markForCheck();

    try {
      const formValue = this.accountForm.value;
      const payload = this.buildUpdatePayload(formValue);

      this.updateUser(resolvedUserId as string, payload);
    } catch (error) {
      this.handleLoadingError('Failed to prepare update data', error);
    }
  }

  /**
   * Handle file selection for avatar
   */
  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        this._toastr.error('Please select a valid image file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this._toastr.error('Image size should not exceed 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        this.avatarPreview = reader.result as string;
        // Store the file for upload
        this.avatarFile = file;

        // Update the form control and mark as dirty
        const avatarControl = this.accountForm.get('user.avatar');
        if (avatarControl) {
          avatarControl.setValue(file);
          avatarControl.markAsDirty();
          avatarControl.markAsTouched();
        }

        // Mark the entire form as dirty to enable the update button
        this.accountForm.markAsDirty();

        this._changeDetectorRef.markForCheck();
      };
      reader.readAsDataURL(file);
    }
  }

  /**
   * Reset form to original values
   */
  resetForm(): void {
    if (this.userData) {
      this.populateForm();
      this.avatarPreview = this.userData.user.avatar || null;
      this.avatarFile = null;
      this._toastr.info('Form reset to original values');
    }
  }

  /**
   * Handle beforeunload event to warn about unsaved changes
   */
  private beforeUnloadHandler(event: BeforeUnloadEvent): void {
    if (this.accountForm.dirty && !this.isSaving) {
      event.preventDefault();
      event.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
    }
  }

  /**
   * Retry loading user data
   */
  retryLoad(): void {
    this.errorInfo = null;
    this.loadUserData();
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Private methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * Initialize form structure
   */
  initializeForm(): void {
    this.accountForm = this._formBuilder.group({
      user: this._formBuilder.group({
        name: ['', [Validators.required]],
        email: ['', [Validators.required, this.emailValidator()]],
        avatar: [''],
        status: [''],
        gender: [''],
        mobile_no: ['', [this.phoneValidator()]],
        country_code: [''],
        profil: [''],
      }),
      organization: this._formBuilder.group(
        {
          _id: [''],
          legalName: [''],
          commercialName: [''],
          acronym: ['', [this.acronymDoesNotExceedCompanyName()]],
          address: this._formBuilder.group({
            street: [''],
            city: [''],
            state: [''],
            country: [''],
            postalCode: [''],
          }),
          email: ['', [Validators.required, this.emailValidator()]],
          phone: ['', [this.phoneValidator()]],
          websiteUrl: ['', [this.urlValidator()]],
          description: [''],
          registrationNumber: [''],
          taxId: [''],
          foundingDate: [null, [this.foundingDateValidator()]],
          status: [''],
          self_organization: [false],
        },
        {
          validators: [this.acronymDoesNotExceedCompanyName()],
        }
      ),
      userOrganization: this._formBuilder.group({
        _id: [''],
        function: [''],
        role: [''],
        status: [''],
      }),
    });
  }
  /**
   * Custom email validator that requires domain extension
   */
  private emailValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null; // Do not validate if empty (let 'required' handle it)
      }

      // More strict regex that requires a domain extension
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

      const valid = emailRegex.test(control.value);
      return valid ? null : { invalidEmail: true };
    };
  }
  /**
   * Strict universal international phone validator
   * - Starts with optional + followed by digits
   * - Only allows +, -, spaces, (), . between digits (not at start/end)
   * - No letters allowed anywhere
   * - 8-15 digits total (E.164 standard)
   */
  private phoneValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const value = control.value.trim();

      // 1. Check that there are no letters
      if (/[a-zA-Z]/.test(value)) {
        return { invalidPhone: true };
      }

      // 2. Check the global format:
      // - Optional "+" at the beginning followed by a digit
      // - Contains only digits and authorized separators
      // - Ends with a digit
      const validFormatRegex = /^\+?[0-9][\d\s\-\(\)\.]*[0-9]$/;

      // Special cases: single number with no formatting
      const singleNumberRegex = /^[0-9]+$/;
      const startsWithPlusRegex = /^\+[0-9]+$/;

      const hasValidFormat =
        validFormatRegex.test(value) ||
        singleNumberRegex.test(value) ||
        startsWithPlusRegex.test(value);

      if (!hasValidFormat) {
        return { invalidPhone: true };
      }

      // 3. Extract digits only to check the length
      const digitsOnly = value.replace(/\D/g, '');

      // 4. Check the length according to E.164 (8–15 digits)
      const hasValidLength = digitsOnly.length >= 8 && digitsOnly.length <= 15;

      if (!hasValidLength) {
        return { invalidPhone: true };
      }

      // 5. Check that there are no consecutive special characters
      if (/[\s\-\(\)\.]{2,}/.test(value)) {
        return { invalidPhone: true };
      }

      // 6. Check that parentheses are properly closed
      const openParens = (value.match(/\(/g) || []).length;
      const closeParens = (value.match(/\)/g) || []).length;
      if (openParens !== closeParens) {
        return { invalidPhone: true };
      }

      return null;
    };
  }

  private acronymDoesNotExceedCompanyName(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      if (!group) return null;

      const legalName = group.get('legalName')?.value || '';
      const commercialName = group.get('commercialName')?.value || '';
      const acronym = group.get('acronym')?.value || '';

      const referenceName = commercialName || legalName;

      if (!referenceName || !acronym) return null;

      if (acronym.length > referenceName.length) {
        group.get('acronym')?.setErrors({ acronymTooLong: true });
        return { acronymTooLong: true };
      }

      if (group.get('acronym')?.hasError('acronymTooLong')) {
        group.get('acronym')?.setErrors(null);
      }

      return null;
    };
  }
  /**
   * Website URL validator
   * Validates proper URL format with protocol and domain
   */
  private urlValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null; // Ne valide pas si vide
      }

      const value = control.value.trim();

      const urlRegex =
        /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{2,}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;

      const valid = urlRegex.test(value);
      return valid ? null : { invalidUrl: true };
    };
  }

  /**
   * Founding date validator for manual input
   * Ensures manually typed dates are valid and not in the future
   */
  private foundingDateValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      let dateValue: Date;

      if (control.value instanceof Date) {
        dateValue = control.value;
      } else {
        dateValue = new Date(control.value);
      }

      if (isNaN(dateValue.getTime())) {
        return { invalidDate: true };
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      dateValue.setHours(0, 0, 0, 0);

      if (dateValue > today) {
        return { futureDate: true };
      }

      return null;
    };
  }

  /**
   * Load user data
   */
  private loadUserData(): void {
    this.isLoading = true;
    this.errorInfo = null;
    this._changeDetectorRef.markForCheck();

    const userId = localStorage.getItem('userId');

    if (userId) {
      this.fetchDetailedUserData(userId);
    } else {
      this.handleLoadingError('No user ID found');
    }
  }

  /**
   * Load profils data
   */
  private loadProfils(): void {
    this.profilsLoading = true;
    // Disable the profil form control while loading
    this.accountForm.get('user.profil')?.disable();
    this._changeDetectorRef.markForCheck();

    this._profilService
      .getProfils()
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (profils) => {
          this.profils = profils;
          this.profilsLoading = false;
          // Re-enable the profil form control after loading
          this.accountForm.get('user.profil')?.enable();
          this._changeDetectorRef.markForCheck();
        },
        error: (error) => {
          this.profilsLoading = false;
          // Re-enable the profil form control even on error
          this.accountForm.get('user.profil')?.enable();
          this._changeDetectorRef.markForCheck();
        },
      });
  }

  /**
   * Fetch detailed user data from API
   */
  private fetchDetailedUserData(userId: string): void {
    this._userService
      .getMe(userId)
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => {
          this.isLoading = false;
          this._changeDetectorRef.markForCheck();
        })
      )
      .subscribe({
        next: (response) => {
          this.userData = response;
          this.initializeUserRole();
          this.populateForm();

          // Update UserService with the loaded user data
          if (response.user) {
            this._userService.user = response.user;

            // Update localStorage with the loaded user data
            localStorage.setItem('user', JSON.stringify(response.user));

            // Reload profile ID in QuizService to ensure synchronization
            this._quizService.reloadProfileId();
          }
        },
        error: (error) => {
          this.handleLoadingError('Failed to load detailed user data', error);
        },
      });
  }

  /**
   * Initialize user role and type
   */
  private initializeUserRole(): void {
    if (this.userData?.user?.role) {
      this.currentUserRole = Array.isArray(this.userData.user.role)
        ? this.userData.user.role[0]
        : this.userData.user.role;

      this.isInstitutionUser = this.currentUserRole === 5;
      this.isPMEUser = this.currentUserRole === 4;
    }
  }

  /**
   * Populate form with user data
   */
  private populateForm(): void {
    if (!this.userData) return;

    // Load profils if not already loaded
    if (this.profils.length === 0) {
      this.loadProfils();
    }

    // Set avatar preview and reset file
    this.avatarPreview = this.userData.user.avatar;
    this.avatarFile = null;

    const profilId =
      this.userData.subCategory?._id ||
      this.userData.subCategory?.categoryId ||
      this.userData.profil?._id ||
      ((this.userData.user as any).profil_id && (this.userData.user as any).profil_id.length > 0
        ? (this.userData.user as any).profil_id[0]._id
        : '');
    // Populate user section
    this.accountForm.patchValue({
      user: {
        name: this.userData.user.name || '',
        email: this.userData.user.email || '',
        avatar: this.userData.user.avatar || '',
        status: this.userData.user.status || 'Active',
        gender: this.userData.user.gender || '',
        mobile_no: this.userData.user.mobile_no || '',
        country_code: this.userData.user.country_code || '',
        profil: profilId,
      },
    });

    // Populate organization section
    if (this.userData.organization) {
      // Organization exists - populate with existing data
      this.accountForm.patchValue({
        organization: {
          _id: this.userData.organization._id || '',
          legalName: this.userData.organization.legalName || '',
          commercialName: this.userData.organization.commercialName || '',
          acronym: this.userData.organization.acronym || '',
          address: {
            street: this.userData.organization.address?.rue || '',
            city: this.userData.organization.address?.city || '',
            state: this.userData.organization.address?.state || '',
            country: this.userData.organization.address?.country || '',
            postalCode: this.userData.organization.address?.postalCode || '',
          },
          email: this.userData.organization.email || '',
          phone: this.userData.organization.phone || '',
          websiteUrl: this.userData.organization.websiteUrl || '',
          description: this.userData.organization.description || '',
          registrationNumber: this.userData.organization.registrationNumber || '',
          taxId: this.userData.organization.taxId || '',
          foundingDate: this.userData.organization.foundingDate
            ? new Date(this.userData.organization.foundingDate)
            : null,
          status: this.userData.organization.status || 'Active',
          self_organization: this.userData.organization.self_organization || false,
        },
      });
    } else {
      // First-time user - just mark fields as needing attention, don't pre-fill
      this.markOrganizationFieldsAsTouched();

      // Auto-scroll to organization section after form is populated
      setTimeout(() => {
        this.scrollToOrganizationSection();
      }, 300);
    }

    // Populate user organization section
    if (this.userData.userOrganisation) {
      this.accountForm.patchValue({
        userOrganization: {
          _id: this.userData.userOrganisation._id || '',
          function: this.userData.userOrganisation.function || '',
          role: this.userData.userOrganisation.role || '',
          status: this.userData.userOrganisation.status || '',
        },
      });
    }

    // Disable status fields
    this.accountForm.get('user.status')?.disable();
    this.accountForm.get('organization.status')?.disable();
  }

  /**
   * Build update payload based on user role
   */
  private buildUpdatePayload(formValue: any): any {
    const selectedProfilId = formValue.user.profil;
    const subCategoryId = selectedProfilId
      ? this.resolveSubCategoryIdFromProfil(selectedProfilId)
      : undefined;

    const payload: any = {
      // User basic information
      name: formValue.user.name,
      email: formValue.user.email,
      gender: formValue.user.gender,
      mobile_no: formValue.user.mobile_no,
      ...(subCategoryId && { subCategoryId }),
      // Note: country_code is not accepted by the backend API

      // Avatar
      avatar: this.avatarFile
        ? this.avatarPreview
        : this.avatarPreview && this.avatarPreview !== this.userData?.user?.avatar
        ? this.avatarPreview
        : undefined,

      // Organization information (flat structure as expected by backend)
      // Address will be sent as nested object: { address: { city: "...", country: "...", rue: "...", state: "...", postcode: "..." } }
      organizationEmail: formValue.organization?.email,
      legalName: formValue.organization?.legalName,
      commercialName: formValue.organization?.commercialName,
      ...(formValue.organization?.acronym &&
        formValue.organization.acronym.trim() !== '' && {
          acronym: formValue.organization.acronym,
        }),
      // Address as nested object
      ...(formValue.organization?.address && {
        address: {
          city: formValue.organization.address.city || '',
          country: formValue.organization.address.country || '',
          rue: formValue.organization.address.street || '',
          state: formValue.organization.address.state || '',
          postcode: formValue.organization.address.postalCode || '',
        },
      }),
      ...(formValue.organization?.phone &&
        formValue.organization.phone.trim() !== '' && { phone: formValue.organization.phone }),
      ...(formValue.organization?.websiteUrl &&
        formValue.organization.websiteUrl.trim() !== '' && {
          websiteUrl: formValue.organization.websiteUrl,
        }),
      ...(formValue.organization?.description &&
        formValue.organization.description.trim() !== '' && {
          description: formValue.organization.description,
        }),
      ...(formValue.organization?.registrationNumber &&
        formValue.organization.registrationNumber.trim() !== '' && {
          registrationNumber: formValue.organization.registrationNumber,
        }),
      ...(formValue.organization?.taxId &&
        formValue.organization.taxId.trim() !== '' && {
          taxId: formValue.organization.taxId,
        }),
      ...(formValue.organization?.foundingDate && {
        foundingDate:
          formValue.organization.foundingDate instanceof Date
            ? formValue.organization.foundingDate.toISOString().split('T')[0]
            : formValue.organization.foundingDate,
      }),
    };

    return payload;
  }

  /**
   * Update user data
   */
  private updateUser(userId: string, payload: any): void {
    this._userService
      .updateUserCompany(userId, payload)
      .pipe(
        takeUntil(this._unsubscribeAll),
        timeout(30000), // 30 second timeout
        finalize(() => {
          this.isSaving = false;
          this._changeDetectorRef.markForCheck();
        })
      )
      .subscribe({
        next: (response) => {
          this._toastr.success('Profile updated successfully');

          // Update local user data with response if available
          if (response && response.data) {
            this.userData = response.data;
            this.populateForm();
            this.accountForm.markAsPristine();
            this.avatarFile = null;

            // Update UserService with the new user data
            this._userService.user = response.data.user;
            this._userService.userValue = response.data.user;

            // Update localStorage with the new user data
            localStorage.setItem('user', JSON.stringify(response.data.user));

            // Update organization separately if it exists
            if (response.data.organization) {
              localStorage.setItem('organization', JSON.stringify(response.data.organization));
            } else if (response.data.user?.organisation) {
              // Fallback: try from user object
              localStorage.setItem('organization', JSON.stringify(response.data.user.organisation));
            } else if (response.data.user?.organization) {
              // Fallback: try with 'o' instead of 'ou'
              localStorage.setItem('organization', JSON.stringify(response.data.user.organization));
            }

            // Also update the complete user data structure in localStorage for the guard service
            localStorage.setItem('completeUserData', JSON.stringify(response.data));

            // Reload navigation to reflect any role changes
            this._navigationService.get().subscribe();

            // Reload profile ID in QuizService to reflect profile changes
            this._quizService.reloadProfileId();

            // Force change detection to update the UI
            this._changeDetectorRef.detectChanges();

            // Check and show first action guide modal if this is first login
            this.checkAndShowFirstActionGuide(response.data.user);
          } else {
            // Refresh user data from server
            this.loadUserData();
          }
        },
        error: (error) => {
          this.handleUpdateError(error);
        },
      });
  }

  /**
   * Handle update errors - show in snackbar only
   */
  private handleUpdateError(error: any): void {
    this.isSaving = false;
    this._changeDetectorRef.markForCheck();

    // Use centralized error handling service
    const errorInfo = this._errorHandlingService.processError(error);

    // Show error in snackbar
    this._toastr.error(errorInfo.message, 'Update Failed');
  }

  /**
   * Handle loading errors - show on page
   */
  private handleLoadingError(message: string, error?: any): void {
    this.isLoading = false;
    this.isSaving = false;

    if (error) {
      // Use centralized error handling service
      this.errorInfo = this._errorHandlingService.processError(error);
    } else {
      this.errorInfo = {
        type: 'backend',
        message: message,
        canRetry: true,
        isTemporary: false,
      };
    }

    this._changeDetectorRef.markForCheck();
  }

  /**
   * Mark organization fields as touched to draw attention for first-time users
   */
  private markOrganizationFieldsAsTouched(): void {
    const orgForm = this.accountForm.get('organization');
    if (orgForm) {
      // Mark key organization fields as touched to show they need attention
      const importantFields = ['legalName', 'commercialName', 'email', 'phone', 'description'];
      importantFields.forEach((fieldName) => {
        const field = orgForm.get(fieldName);
        if (field) {
          field.markAsTouched();
        }
      });

      // Also mark address fields
      const addressForm = orgForm.get('address');
      if (addressForm) {
        const addressFields = ['street', 'city', 'country'];
        addressFields.forEach((fieldName) => {
          const field = addressForm.get(fieldName);
          if (field) {
            field.markAsTouched();
          }
        });
      }
    }
  }

  /**
   * Check if this is a first-time user (no organization data)
   */
  isFirstTimeUser(): boolean {
    return !this.userData?.organization;
  }

  /**
   * Scroll to organization section for first-time users
   */
  private scrollToOrganizationSection(): void {
    const organizationSection = document.getElementById('organization-section');
    if (organizationSection) {
      organizationSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
        inline: 'nearest',
      });

      // Add a subtle highlight animation
      organizationSection.classList.add('highlight-section');
      setTimeout(() => {
        organizationSection.classList.remove('highlight-section');
      }, 2000);
    }
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Helper methods for template
  // -----------------------------------------------------------------------------------------------------

  /**
   * Check if user is institution admin
   */
  isInstitutionAdmin(): boolean {
    return this.currentUserRole === 5;
  }

  /**
   * Check if user is PME employee
   */
  isPMEEmployee(): boolean {
    return this.currentUserRole === 4;
  }

  /**
   * Get user role display name
   */
  getUserRoleName(): string {
    switch (this.currentUserRole) {
      case 5:
        return 'Institution Administrator';
      case 4:
        return 'PME Employee';
      default:
        return 'Unknown Role';
    }
  }

  /**
   * Get user type display name
   */
  getUserTypeName(): string {
    if (this.isInstitutionUser) {
      return 'Institution';
    } else if (this.isPMEUser) {
      return 'PME (Petite et Moyenne Entreprise)';
    }
    return 'Organization';
  }

  /**
   * Check if user has organization data
   */
  hasOrganizationData(): boolean {
    return !!this.userData?.organization?._id;
  }

  /**
   * Check if user has user organization data
   */
  hasUserOrganizationData(): boolean {
    return !!this.userData?.userOrganisation?._id;
  }

  /**
   * Get organization display name
   */
  getOrganizationDisplayName(): string {
    if (this.userData?.organization) {
      return (
        this.userData.organization.commercialName ||
        this.userData.organization.legalName ||
        'Unknown Organization'
      );
    }
    return 'No Organization';
  }

  /**
   * Get user function/position
   */
  getUserFunction(): string {
    if (this.userData?.userOrganisation) {
      return this.userData.userOrganisation.function || 'Not specified';
    }
    return 'Not specified';
  }

  /**
   * Get user role in organization
   */
  getUserRoleInOrganization(): string {
    if (this.userData?.userOrganisation) {
      return this.userData.userOrganisation.role || 'Not specified';
    }
    return 'Not specified';
  }

  /**
   * Check if avatar has changed
   */
  hasAvatarChanged(): boolean {
    return (
      this.avatarFile !== null ||
      (this.avatarPreview !== null && this.avatarPreview !== this.userData?.user?.avatar)
    );
  }

  /**
   * Get profil display name by ID
   */
  getProfilDisplayName(profilId: string): string {
    const profil = this.profils.find(
      (p) =>
        p.subcategory?._id === profilId ||
        p.profil?._id === profilId ||
        p.subcategory?.categoryId === profilId
    );
    return (
      profil?.profil?.label ||
      profil?.subcategory?.label ||
      profil?.translation ||
      profil?.profil?.en ||
      profil?.profil?.fr ||
      'Unknown Profile'
    );
  }

  /**
   * Get filtered profils based on the connected user's role
   */
  get filteredProfils(): ProfilResponse[] {
    if (!this.currentUserRole) {
      return this.profils;
    }

    return this.profils.filter((profil) => {
      const roles = profil.subcategory?.role;
      return Array.isArray(roles) && roles.includes(this.currentUserRole as number);
    });
  }

  /**
   * Resolve profil ID independent of payload shape
   */
  getProfilId(profil: ProfilResponse): string | undefined {
    return profil.subcategory?._id || profil.profil?._id || profil.subcategory?.categoryId;
  }

  /**
   * Get current user's profile in English
   */
  getCurrentProfilInEnglish(): string {
    if (this.userData?.subCategory) {
      return (
        this.userData.subCategory.label ||
        this.userData.subCategory.en ||
        this.userData.subCategory.fr ||
        this.userData.subCategory.profil?.label ||
        'Unknown Profile'
      );
    }
    if (this.userData?.profil) {
      return (
        this.userData.profil.label ||
        this.userData.profil.en ||
        this.userData.profil.fr ||
        'Unknown Profile'
      );
    }
    return 'No Profile Selected';
  }

  /**
   * Check if this is first login and show the action guide modal
   */
  private checkAndShowFirstActionGuide(user: User): void {
    // Check if firstLogin flag exists in localStorage
    const firstLogin = localStorage.getItem('firstLogin') === 'true';

    if (!firstLogin || !user.role || !Array.isArray(user.role)) {
      return;
    }

    // Check if user is PME or Institution (roles 3, 4, 5)
    const isPMEorInstitution =
      user.role.includes(3) || user.role.includes(4) || user.role.includes(5);

    if (!isPMEorInstitution) {
      return;
    }

    // Show the modal after a small delay to ensure smooth UX
    setTimeout(() => {
      const dialogRef = this._dialog.open(FirstActionGuideModalComponent, {
        width: '600px',
        maxWidth: '95vw',
        disableClose: false,
        panelClass: 'first-action-guide-dialog',
        data: {
          userRole: user.role,
          userName: user.name?.split(' ')[0] || 'there',
        },
      });

      // Keep firstLogin flag for future onboarding scenarios
      dialogRef.afterClosed().subscribe(() => {
        // Don't remove firstLogin - keep it for other onboarding scenarios
      });
    }, 500);
  }

  /**
   * Check if this is an institution's first login
   */
  public isInstitutionFirstLogin(): boolean {
    const firstLogin = localStorage.getItem('firstLogin') === 'true';
    const isInstitution = this.userData?.user?.role?.includes(5); // Institution Admin
    const orgName = this.userData?.organization?.legalName || '';
    const userName = this.userData?.user?.name || '';
    // Organization is not customized if it's empty OR if it equals the user name
    const organizationNotCustomized = !orgName || orgName === userName;

    return firstLogin && isInstitution && organizationNotCustomized;
  }

  /**
   * Check if this is a PME's first login
   */
  public isPMEFirstLogin(): boolean {
    const firstLogin = localStorage.getItem('firstLogin') === 'true';
    const isPME = this.userData?.user?.role?.includes(3) || this.userData?.user?.role?.includes(4); // PME roles
    const orgName = this.userData?.organization?.legalName || '';
    const userName = this.userData?.user?.name || '';
    // Organization is not customized if it's empty OR if it equals the user name
    const organizationNotCustomized = !orgName || orgName === userName;

    return firstLogin && isPME && organizationNotCustomized;
  }

  /**
   * Resolve subcategory id from selected profil/category id
   */
  private resolveSubCategoryIdFromProfil(selectedId: string): string | undefined {
    if (!selectedId) {
      return this.userData?.subCategory?._id;
    }

    const profil = this.profils.find(
      (p) =>
        p.subcategory?._id === selectedId ||
        p.profil?._id === selectedId ||
        p.subcategory?.categoryId === selectedId
    );

    if (!profil) {
      return this.userData?.subCategory?._id || selectedId;
    }

    return profil.subcategory?._id || this.userData?.subCategory?._id || selectedId;
  }
}
