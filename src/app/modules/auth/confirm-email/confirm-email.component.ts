import { Component, OnInit } from '@angular/core';
import {
    FuseAlertComponent,
    FuseAlertType,
} from '../../../../@fuse/components/alert';
import {
    FormsModule,
    ReactiveFormsModule,
    UntypedFormGroup,
} from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { NgIf } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FeatureFlagsService } from 'app/core/feature-flags/feature-flags.service';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';

@Component({
    selector: 'app-confirm-email',
    templateUrl: './confirm-email.component.html',
    styleUrls: ['./confirm-email.component.scss'],
    standalone: true,
    imports: [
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
})
export class ConfirmEmailComponent implements OnInit {
    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    forgotPasswordForm: UntypedFormGroup;
    showAlert: boolean = false;

    constructor(
        private readonly authService: AuthService,
        private readonly route: ActivatedRoute,

        private readonly _errorHandlingService: ErrorHandlingService
    ) {}

    ngOnInit(): void {
        const token = this.route.snapshot.paramMap.get('token');
        if (token) {
            this.authService.confirmEmail(token).subscribe({
                error: (error) => {
                    // Use service to manage error
                    const processedError =
                        this._errorHandlingService.processError(error);

                    this.alert = {
                        type: 'error',
                        message: processedError.message,
                    };
                },
            });
        }
    }
}
