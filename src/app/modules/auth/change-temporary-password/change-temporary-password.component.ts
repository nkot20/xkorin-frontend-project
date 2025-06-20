import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule, NgIf } from '@angular/common';
import { FuseAlertComponent, FuseAlertType } from '@fuse/components/alert';
import {
    FormsModule,
    NgForm,
    ReactiveFormsModule,
    UntypedFormBuilder,
    UntypedFormGroup,
    Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';
import { finalize } from 'rxjs';

@Component({
    selector: 'app-change-temporary-password',
    standalone: true,
    imports: [
        CommonModule,
        NgIf,
        FuseAlertComponent,
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        RouterLink,
    ],
    templateUrl: './change-temporary-password.component.html',
    styleUrls: ['./change-temporary-password.component.scss'],
})
export class ChangeTemporaryPasswordComponent implements OnInit {
    @ViewChild('changeTemporaryPasswordNgForm')
    changeTemporaryPasswordNgForm: NgForm;

    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    changeTemporaryPasswordForm: UntypedFormGroup;
    showAlert: boolean = false;

    // to know if it concern jury
    isNewJury: boolean = false;

    /**
     * Constructor
     */
    constructor(
        private _authService: AuthService,
        private _formBuilder: UntypedFormBuilder,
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
        this.changeTemporaryPasswordForm = this._formBuilder.group({
            email: ['', Validators.required],
            temporaryPassword: ['', Validators.required],
            newPassword: ['', Validators.required],
        });

        // Check if the user comes from the jury path
        this.isNewJury = localStorage.getItem('newJuryFlow') === 'true';

        // Clean the flag after use
        if (this.isNewJury) {
            localStorage.removeItem('newJuryFlow');
        }
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Reset password
     */
    resetPassword(): void {
        // Return if the form is invalid
        if (this.changeTemporaryPasswordForm.invalid) {
            return;
        }

        // Disable the form
        this.changeTemporaryPasswordForm.disable();

        // Hide the alert
        this.showAlert = false;

        // Send the request to the server
        this._authService
            .ChangeTemporaryPassword(this.changeTemporaryPasswordForm.value)
            .pipe(
                finalize(() => {
                    // Re-enable the form
                    this.changeTemporaryPasswordForm.enable();

                    // Reset the form
                    this.changeTemporaryPasswordNgForm.resetForm();

                    // Show the alert
                    this.showAlert = true;
                })
            )
            .subscribe(
                (response) => {
                    // Set the alert
                    this.alert = {
                        type: 'success',
                        message: 'Your password has been reset.',
                    };
                    const user = response.user;
                    const roleArray = user.role || [];
                    //
                    if (roleArray.includes(4)) {
                        this._router.navigate(['/dashboards/sme']);
                    } else if (roleArray.includes(5)) {
                        this._router.navigate(['/dashboards/institution']);
                    } else if (roleArray.includes(8)) {
                        this._router.navigate(['/jury/home']);
                    }
                },
                (error) => {
                    // Set the alert
                    this.alert = {
                        type: 'error',
                        message:
                            error?.error?.message ||
                            'Something went wrong, please try again.',
                    };
                }
            );
    }
}
