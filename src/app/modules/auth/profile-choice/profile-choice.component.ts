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
import { Router } from '@angular/router';
import { fuseAnimations } from '@fuse/animations';
import { FuseAlertComponent, FuseAlertType } from '@fuse/components/alert';

import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { Category } from 'app/core/category/category.types';
import {
    selectCategories,
    selectCategoryError,
    selectCategoryLoading,
} from 'app/state/category/category.selector';
import {
    loadCategories,
    setSelectedCategory,
} from 'app/state/category/category.actions';

@Component({
    selector: 'app-profile-choice',
    standalone: true,
    encapsulation: ViewEncapsulation.None,
    animations: fuseAnimations,
    templateUrl: './profile-choice.component.html',
    imports: [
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
        FuseAlertComponent,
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
    error$: Observable<string>;

    // language
    language: string;

    // without api
    categories = ['Owner', 'Partner', 'MPE'];

    /**
     * Constructor
     */
    constructor(
        private readonly _formBuilder: UntypedFormBuilder,
        private readonly _router: Router,
        private readonly store: Store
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

        this.language = 'en';
        // dispach category
        this.store.dispatch(loadCategories({ isoCode: this.language }));
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * profile choice
     */
    profileChoice(category: Category): void {
        this.showAlert = false;
        if (this.profileChoiceForm.invalid) {
            return;
        }

        //Save category selected to the store
        this.store.dispatch(setSelectedCategory({ category }));
        // Make sure the form is not disabled before navigating

        if (!this.profileChoiceForm.disabled) {
            this._router.navigate(['/sign-up']);
        }
    }

    isDisabledCategory(category: any): boolean {
        const enabledLabels = [
            'Program Providers Actors',
            'Ressources Seekers',
        ];
        return !enabledLabels.includes(category.label);
    }
}
