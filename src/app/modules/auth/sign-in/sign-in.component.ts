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
    isOtherAuthOption = this.featureFlagsService.isEnabled(
        FEATURE_FLAGS.OTHER_AUTH_OPTION
    );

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
        });
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

/**
 * Sign in
 */
signIn(): void {
    //  Return if the form is invalid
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
            // L'APPEL A RÉUSSI.
            // Le AuthService a déjà stocké toutes les informations dans le localStorage.
            // Nous pouvons maintenant lire ces informations de manière fiable depuis le service.

            // On récupère le rôle directement depuis l'accesseur du service.
            const roleArray = this._authService.user.role || [];
            
            // On vérifie si l'API a renvoyé une information sur le mot de passe temporaire.
            // Note: Il faudra peut-être ajuster comment cette info est stockée si nécessaire.
            // Pour l'instant, on suppose qu'elle est dans l'objet 'user'.
            const isTemporaryPassword = this._authService.user.isTemporaryPassword === true;

            // La redirection est maintenant plus propre et plus fiable.
            if (roleArray.includes(3) || roleArray.includes(4)) {
                this._router.navigate(['/dashboard']);
            } else if (roleArray.includes(5)) {
                this._router.navigate(['/dashboards/institution']);
            } else if (roleArray.includes(8)) {
                if (isTemporaryPassword) {
                    this._router.navigate(['change-temporary-password']);
                } else {
                    this._router.navigate(['/jury/home']);
                }
            } else {
                // Fallback au cas où aucun rôle ne correspond.
                this._router.navigate(['/dashboard']);
            }
        },
        error: (error) => {
            // La gestion d'erreur reste la même, elle est parfaite.
            this.signInForm.enable();
            this.signInNgForm.resetForm();

            const processedError =
                this._errorHandlingService.processError(error);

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
