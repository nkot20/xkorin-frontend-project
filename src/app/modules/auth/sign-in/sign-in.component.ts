import { NgIf } from '@angular/common';
import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import {
  FormsModule,
  NgForm,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { fuseAnimations } from '@fuse/animations';
import { FuseAlertComponent, FuseAlertType } from '@fuse/components/alert';
import { AuthService } from 'app/core/auth/auth.service';
import { User } from '../../../core/user/user.types';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { FeatureFlagsService } from 'app/core/feature-flags/feature-flags.service';
import { FEATURE_FLAGS } from 'app/core/feature-flags/feature-flags.config';

@Component({
  selector: 'auth-sign-in',
  templateUrl: './sign-in.component.html',
  encapsulation: ViewEncapsulation.None,
  animations: fuseAnimations,
  standalone: true,
  imports: [
    RouterLink,
    FuseAlertComponent,
    NgIf,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
  ],
})
export class AuthSignInComponent implements OnInit {
  @ViewChild('signInNgForm') signInNgForm: NgForm;

  alert: { type: FuseAlertType; message: string } = {
    type: 'success',
    message: '',
  };
  signInForm: UntypedFormGroup;
  showAlert: boolean = false;
  showSuccessAlert = false;
  successMessage = 'You have successfully logged in!';

  user: User;

  // for the user jury who come with a invitation
  isNewJury: boolean = false;

  // Flag definituion for the template
  isOtherAuthOption = this.featureFlagsService.isEnabled(FEATURE_FLAGS.OTHER_AUTH_OPTION);

  isExpired: boolean = false;

  /**
   * Constructor
   */
  constructor(
    private readonly _authService: AuthService,
    private readonly _formBuilder: UntypedFormBuilder,
    private readonly _router: Router,
    private route: ActivatedRoute,
    private readonly _errorHandlingService: ErrorHandlingService,
    private featureFlagsService: FeatureFlagsService
  ) {}

  // -----------------------------------------------------------------------------------------------------
  // @ Lifecycle hooks
  // -----------------------------------------------------------------------------------------------------

  /**
   * On init
   */
  ngOnInit(): void {
    // Create the form
    this.signInForm = this._formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });

    // Check if the user has just accepted a jury invitation
    this.route.queryParams.subscribe((params) => {
      this.isNewJury = params['newJury'] === 'true';
      this.isExpired = params['expired'] === 'true';
    });
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * Sign in
   */
  signIn(): void {
    //  Return if the form is invalid
    if (this.signInForm.invalid) {
      return;
    }

    // Disable the form
    this.signInForm.disable();

    // Hide the alert
    this.showAlert = false;

    // Send credentials directly to the AuthService
    this._authService.signIn(this.signInForm.value).subscribe({
      next: () => {
        // THE CALL SUCCEEDED.
        // The AuthService has already stored all information in localStorage.
        // We can now read this information reliably from the service.

        // We get the role directly from the service accessor.
        const roleArray = this._authService.user.role || [];

        // We check if the API returned information about a temporary password.
        const isTemporaryPassword = this._authService.user.isTemporaryPassword === true;

        // Check if this is the user's first login (from backend)
        const firstLogin = this._authService.user.firstLogin === true;

        // Priority 1: Temporary password (must be changed immediately)
        if (isTemporaryPassword && roleArray.includes(8)) {
          this._router.navigate(['change-temporary-password']);
          return;
        }

        // Priority 2: First login for PME and Institution users (redirect to dashboard with empty state)
        if (
          firstLogin &&
          (roleArray.includes(3) ||
            roleArray.includes(4) ||
            roleArray.includes(5) ||
            roleArray.includes(9))
        ) {
          // Redirect to appropriate dashboard based on role
          if (roleArray.includes(3) || roleArray.includes(4)) {
            this._router.navigate(['/dashboard']);
          } else if (roleArray.includes(5) || roleArray.includes(9)) {
            this._router.navigate(['/dashboards/institution']);
          }
          return;
        }

        // Priority 3: Normal redirection based on role
        if (roleArray.includes(3) || roleArray.includes(4)) {
          this._router.navigate(['/dashboard']);
        } else if (roleArray.includes(5) || roleArray.includes(9)) {
          this._router.navigate(['/dashboards/institution']);
        } else if (roleArray.includes(8)) {
          this._router.navigate(['/jury/home']);
        } else {
          // Fallback in case no role matches.
          this._router.navigate(['/dashboard']);
        }
      },
      error: (error) => {
        // Error handling remains the same, it's perfect.
        this.signInForm.enable();
        this.signInNgForm.resetForm();

        const processedError = this._errorHandlingService.processError(error);

        this.alert = {
          type: 'error',
          message: processedError.message,
        };
        this.showAlert = true;
      },
    });
  }

  hasRole(roles, role) {
    // Verify if role is an array
    if (!Array.isArray(roles)) {
      throw new Error('The first argument must be an array');
    }
    // Use includes() method to verify if the role is present in the array
    return roles.includes(role);
  }
}
