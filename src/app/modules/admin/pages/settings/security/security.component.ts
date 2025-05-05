import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule, ReactiveFormsModule, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FuseAlertType } from '@fuse/components/alert';
import { AuthService } from 'app/core/auth/auth.service';
import { UserService } from '../../../../../core/user/user.service';
import { Subject, takeUntil } from 'rxjs';
import { User } from 'app/core/user/user.types';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector       : 'settings-security',
    templateUrl    : './security.component.html',
    encapsulation  : ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone     : true,
    imports        : [FormsModule, ReactiveFormsModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSlideToggleModule, MatButtonModule],
})
export class SettingsSecurityComponent implements OnInit, OnDestroy
{
    alert: { type: FuseAlertType; message: string } = {
        type   : 'success',
        message: '',
    };
    showAlert: boolean = false;

    securityForm: UntypedFormGroup;
    private currentUserEmail: string;
    private readonly _unsubscribeAll: Subject<any> = new Subject<any>();

    
    constructor(
        private readonly _authService: AuthService,
        private readonly _formBuilder: UntypedFormBuilder,
        private readonly _userService: UserService,
        private readonly _changeDetectorRef: ChangeDetectorRef,
        private readonly toastr: ToastrService
    ) {}
    

    ngOnInit(): void {
        this.securityForm = this._formBuilder.group({
            oldPassword: ['', Validators.required],
            newPassword: ['', Validators.required],
            twoStep: [true],
            askPasswordChange: [false]
        });
    
        // Get the email
        this._userService.user$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(user => {
                if (user?.id) {
                    this._userService.getMe(user.id)
                        .pipe(takeUntil(this._unsubscribeAll))
                        .subscribe({
                            next: (response: any) => {
                                if (response?.user?.email) {
                                    this.currentUserEmail = response.user.email;
                                } else if (response?.email) {
                                    this.currentUserEmail = response.email;
                                }
                                
                                if (this.currentUserEmail) {
                                    this._changeDetectorRef.markForCheck();
                                } else {
                                }
                            },
                            error: (error) => {
                            }
                        });
                }
            });
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * reset-password
     */
    resetPassword(): void {
        if (this.securityForm.invalid) {
            this.toastr.warning('Please fill in all required fields.');
            return;
        }

        if (!this.currentUserEmail) {
            this.toastr.error("The email address could not be found. Please try in again.");
            return;
        }

        const payload = {
            email: this.currentUserEmail,
            oldPassword: this.securityForm.get('oldPassword').value,
            newPassword: this.securityForm.get('newPassword').value
        };

        this._authService.resetPassword(payload)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: () => {
                    this.toastr.success('Password changed successfully.');
                    this.securityForm.patchValue({
                        oldPassword: '',
                        newPassword: ''
                    });
                    this._changeDetectorRef.markForCheck();
                },
                error: (error) => {
                    const errorMessage = error.error?.message || 'Error changing password';
                    this.toastr.error(errorMessage);
                    this._changeDetectorRef.markForCheck();
                }
            });
    }

    ngOnDestroy(): void {
        // Unsubscribe from all subscriptions
        this._unsubscribeAll.next(undefined);
        this._unsubscribeAll.complete();
    }

}