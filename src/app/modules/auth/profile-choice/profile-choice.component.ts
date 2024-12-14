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
import { StoreModule } from '@ngrx/store';
import { CategoryEffects } from 'app/state/category/category.effects';
import { EffectsModule } from '@ngrx/effects';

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
    @ViewChild('signInNgForm') profileChoiceNgForm: NgForm;

    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    profileChoiceForm: UntypedFormGroup;
    showAlert: boolean = false;

    /**
     * Constructor
     */
    constructor(
        private _activatedRoute: ActivatedRoute,
        private _authService: AuthService,
        private _formBuilder: UntypedFormBuilder,
        private _router: Router
    ) {}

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
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Sign in
     */
    profileChoice(): void {
        this.showAlert = false;
        if (this.profileChoiceForm.invalid) {
            return;
        }
        // Assurez-vous que le formulaire n'est pas désactivé avant de naviguer
        if (!this.profileChoiceForm.disabled) {
            this._router.navigate(['/sign-up']);
        }
    }
}
