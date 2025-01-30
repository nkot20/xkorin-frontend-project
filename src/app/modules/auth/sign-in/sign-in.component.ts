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
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import {
    selectSignInError,
    selectSignInLoading,
    selectSignInToken,
    selectSignInUser,
} from 'app/state/sign-in/sign-in.seletor';
import { signIn } from 'app/state/sign-in/sign-in.actions';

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

    // Sign in state
    loading$: Observable<any>;
    user$: Observable<User>;
    access_token$: Observable<String>;
    error$: Observable<String>;

    /**
     * Constructor
     */
    constructor(
        private readonly _activatedRoute: ActivatedRoute,
        private readonly _authService: AuthService,
        private readonly _formBuilder: UntypedFormBuilder,
        private readonly _router: Router,
        private readonly store: Store
    ) {
        this.loading$ = this.store.select(selectSignInLoading);
        this.error$ = this.store.select(selectSignInError);
        this.user$ = this.store.select(selectSignInUser);
        this.access_token$ = this.store.select(selectSignInToken);
    }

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
            rememberMe: [''],
        });
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Sign in
     */
    signIn(): void {
        this.showAlert = false;

        // Validation of form
        if (this.signInForm.invalid) {
            return;
        }

        // Send credentials directly to the AuthService
        const credentials = this.signInForm.value;
        this._authService.signIn(credentials).subscribe({
            next: (user) => {
                if (user) {
                    console.log(user);
                    this.showSuccessAlert = true;
                    this.alert = {
                        type: 'success',
                        message: this.successMessage,
                    };
                    this._router.navigate(['/dashboards/sme']);
                    // if (this.hasRole(user.role, 5) && !user.alreadyLogin) {
                    //     this._router.navigate(['/more-infos']);
                    // } else if (
                    //     this.hasRole(user.role, 3) ||
                    //     this.hasRole(user.role, 4)
                    // ) {
                    //     this._router.navigate(['/dashboards/sme']);
                    // } else if (
                    //     this.hasRole(user.role, 5) ||
                    //     this.hasRole(user.role, 6)
                    // ) {
                    //     this._router.navigate(['/dashboards/institution']);
                    // }
                }
            },
            error: (error) => {
                if (error) {
                    // Réinitialiser le formulaire en cas d'erreur
                    this.signInForm.enable();
                    this.signInNgForm.resetForm();
                    this.alert = {
                        type: 'error',
                        message: error.message || 'An error occurred',
                    };
                    this.showAlert = true;
                }
            },
        });
    }

    // hasRole(roles, role) {

    //     if (!Array.isArray(roles)) {
    //         throw new Error('Le premier argument doit être un tableau.');
    //     }

    //     return roles.includes(role);
    // }
}
