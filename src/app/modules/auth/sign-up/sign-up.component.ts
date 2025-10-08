import { AsyncPipe, NgForOf, NgIf } from '@angular/common';
import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import {
    AbstractControl,
    FormsModule,
    NgForm,
    ReactiveFormsModule,
    UntypedFormBuilder,
    UntypedFormGroup,
    ValidationErrors,
    ValidatorFn,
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
import { MatSelectModule } from '@angular/material/select';
import { Observable } from 'rxjs';
import { Store } from '@ngrx/store';
import {
    selectCategories,
    selectCategoryError,
    selectCategoryLoading,
} from 'app/state/category/category.selector';
import { loadCategories } from 'app/state/category/category.actions';
import { Category } from 'app/core/category/category.types';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';

@Component({
    selector: 'auth-sign-up',
    templateUrl: './sign-up.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: fuseAnimations,
    standalone: true,
    imports: [
        RouterLink,
        NgIf,
        NgForOf,
        FuseAlertComponent,
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatCheckboxModule,
        MatProgressSpinnerModule,
        MatSelectModule,
        AsyncPipe,
    ],
})
export class AuthSignUpComponent implements OnInit {
    @ViewChild('signUpNgForm') signUpNgForm: NgForm;

    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    signUpForm: UntypedFormGroup;
    showAlert: boolean = false;
    isSubmitting: boolean = false;

    // Category observables
    categories$: Observable<Category[]>;
    loading$: Observable<boolean>;
    error$: Observable<string>;

    // Selected category type
    selectedCategoryType: string = '';

    /**
     * Constructor
     */
    constructor(
        private readonly _authService: AuthService,
        private readonly _formBuilder: UntypedFormBuilder,
        private readonly _router: Router,
        private readonly _store: Store,
        private readonly _errorHandlingService: ErrorHandlingService
    ) {
        this.categories$ = this._store.select(selectCategories);
        this.loading$ = this._store.select(selectCategoryLoading);
        this.error$ = this._store.select(selectCategoryError);
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void {
        const isoCode = 'en';

        // Load categories
        this._store.dispatch(loadCategories({ isoCode }));

        // Initialize the sign-up form
        this.signUpForm = this._formBuilder.group({
            username: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]],
            password: [
                '',
                [Validators.required, this.strongPasswordValidator()],
            ],
            category: ['', Validators.required],
            agreements: ['', Validators.requiredTrue],
        });
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Private methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Strong password validator
     */
    private strongPasswordValidator(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const password = control.value;
            if (!password) {
                return null;
            }

            const hasUpperCase = /[A-Z]/.test(password);
            const hasLowerCase = /[a-z]/.test(password);
            const hasNumber = /[0-9]/.test(password);
            const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
            const minLength = password.length >= 8;

            const passwordValid =
                hasUpperCase &&
                hasLowerCase &&
                hasNumber &&
                hasSpecialChar &&
                minLength;

            if (!passwordValid) {
                return { strongPassword: true };
            }

            return null;
        };
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Handle category selection change
     */
    onCategoryChange(category: Category): void {
        if (category) {
            this.selectedCategoryType = category.type;
        }
    }

    /**
     * Sign up
     */
    signUp(): void {
        if (this.signUpForm.invalid) {
            return;
        }

        this.signUpForm.disable();
        this.isSubmitting = true;
        this.showAlert = false;

        // Prepare the payload with the category type
        const formValue = this.signUpForm.value;
        const payload = {
            username: formValue.username,
            email: formValue.email,
            password: formValue.password,
            type: this.selectedCategoryType,
        };

        this._authService.signUp(payload).subscribe({
            next: (response) => {
                this._router.navigateByUrl('/confirmation-required');
            },
            error: (error) => {
                this.signUpForm.enable();
                this.isSubmitting = false;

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
}
