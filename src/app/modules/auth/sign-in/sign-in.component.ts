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

    /**
     * Constructor
     */
    constructor(
        private readonly _authService: AuthService,
        private readonly _formBuilder: UntypedFormBuilder,
        private readonly _router: Router,
        private route: ActivatedRoute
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
            rememberMe: [false],
        });

        // Check if the user has just accepted a jury invitation
        this.route.queryParams.subscribe((params) => {
            this.isNewJury = params['newJury'] === 'true';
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
        const credentials = this.signInForm.value;
        this._authService.signIn(credentials).subscribe({
            next: (response) => {
                if (!response || !response.user) return;

                const user = response.user;
                const roleArray = user.role || [];
                const isTemporaryPassword =
                    response.isTemporaryPassword === true;

                this.showSuccessAlert = true;
                this.alert = {
                    type: 'success',
                    message: this.successMessage,
                };

                if (roleArray.includes(3)) {
                    this._router.navigate(['/dashboards/sme']);
                } else if (roleArray.includes(4)) {
                    this._router.navigate(['/dashboards/sme']);
                } else if (roleArray.includes(5)) {
                    this._router.navigate(['/dashboards/institution']);
                } else if (roleArray.includes(8)) {
                    if (isTemporaryPassword) {
                        this._router.navigate(['change-temporary-password']);
                    } else {
                        this._router.navigate(['/jury/home']);
                    }
                }
            },
            error: (error) => {
                this.signInForm.enable();
                this.signInNgForm.resetForm();
                this.alert = {
                    type: 'error',
                    message: error.message || 'An error occurred',
                };

                // Enhanced error handling to capture different error formats
                let errorMessage = 'An error occurred';

                if (error.error && error.error.message) {
                    // Case: error wrapped in HttpErrorResponse
                    errorMessage = error.error.message;
                } else if (error.message) {
                    // Case: direct error message
                    errorMessage = error.message;
                } else if (typeof error === 'string') {
                    // Case: error is a string
                    errorMessage = error;
                } else if (error.error && typeof error.error === 'string') {
                    // Case: error.error is a string
                    try {
                        const parsedError = JSON.parse(error.error);
                        errorMessage = parsedError.message || errorMessage;
                    } catch (e) {
                        errorMessage = error.error;
                    }
                }

                this.alert = {
                    type: 'error',
                    message: errorMessage,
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
