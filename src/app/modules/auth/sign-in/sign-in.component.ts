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
import { Router, RouterLink } from '@angular/router';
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

    /**
     * Constructor
     */
    constructor(
        private readonly _authService: AuthService,
        private readonly _formBuilder: UntypedFormBuilder,
        private readonly _router: Router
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
            next: (user) => {
                if (user) {
                    this.showSuccessAlert = true;
                    this.alert = {
                        type: 'success',
                        message: this.successMessage,
                    };
                    if (this.hasRole(user.user.role, 4)) {
                        console.log(user.user.role);
                        this._router.navigate(['/dashboards/sme']);
                    } else if (this.hasRole(user.user.role, 5)) {
                        this._router.navigate(['/dashboards/institution']);
                    }
                }
            },
            error: (error) => {
                if (error) {
                    this.signInForm.enable();
                    this.signInNgForm.resetForm();
                    let errorMessage = 'An error occurred';

                    if (error.error && error.error.message) {
                        errorMessage = error.error.message;
                    } else if (error.message) {
                        errorMessage = error.message;
                    }

                    this.alert = {
                        type: 'error',
                        message: errorMessage,
                    };
                    this.showAlert = true;
                }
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
