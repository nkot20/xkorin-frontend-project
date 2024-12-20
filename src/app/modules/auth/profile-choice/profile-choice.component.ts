import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';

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
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { fuseAnimations } from '@fuse/animations';
import { FuseAlertType } from '@fuse/components/alert';
import { AuthService } from 'app/core/auth/auth.service';
import { categoryReducer } from 'app/state/category/category.reducer';
import { Store, StoreModule } from '@ngrx/store';
import { CategoryEffects } from 'app/state/category/category.effects';
import { EffectsModule } from '@ngrx/effects';
import { Observable } from 'rxjs';
import { Category } from 'app/core/category/category.types';
import {
    selectCategories,
    selectCategoryError,
    selectCategoryLoading,
} from 'app/state/category/category.selector';
import { CategoryService } from 'app/core/category/category.service';

@Component({
    selector: 'app-profile-choice',
    standalone: true,
    encapsulation: ViewEncapsulation.None,
    animations: fuseAnimations,
    templateUrl: './profile-choice.component.html',
    imports: [
        RouterLink,
        CommonModule,
        MatIconModule,
        FormsModule,
        ReactiveFormsModule,
        MatStepperModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatOptionModule,
        MatButtonModule,
        MatCheckboxModule,
        MatRadioModule,
        // StoreModule.forFeature('category', categoryReducer),
        // EffectsModule.forFeature([CategoryEffects]),
    ],
})
export class ProfileChoiceComponent implements OnInit {
    // form
    @ViewChild('signInNgForm') profileChoiceNgForm: NgForm;
    profileChoiceForm: UntypedFormGroup;

    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    showAlert: boolean = false;

    // Category state
    loading$: Observable<any>;
    categories$: Observable<Category[]>;
    error$: Observable<String>;

    // without api
    categories = ['Owner', 'Partner', 'MPE'];

    /**
     * Constructor
     */
    constructor(
        private _activatedRoute: ActivatedRoute,
        private _authService: AuthService,
        private _formBuilder: UntypedFormBuilder,
        private _router: Router,
        private store: Store,
        private categoryService: CategoryService
    ) {
        this.loading$ = this.store.select(selectCategoryLoading);
        this.categories$ = this.store.select(selectCategories);
        this.error$ = this.store.select(selectCategoryError);
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    ngOnInit(): void {
        // Profile choice form
        this.profileChoiceForm = this._formBuilder.group({
            profile: ['', Validators.required],
        });

        // dispach category
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Sign in
     */
    profileChoice(category: string): void {
        this.showAlert = false;
        if (this.profileChoiceForm.invalid) {
            return;
        }
        // Assurez-vous que le formulaire n'est pas désactivé avant de naviguer
        if (!this.profileChoiceForm.disabled) {
            this.categoryService.setCategory(category);
            this._router.navigate(['/sign-up']);
        }
    }
}
