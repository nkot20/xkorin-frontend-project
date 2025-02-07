import { TextFieldModule } from '@angular/cdk/text-field';
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    ElementRef,
    OnInit,
    ViewChild,
    ViewEncapsulation,
} from '@angular/core';
import {
    FormsModule,
    ReactiveFormsModule,
    UntypedFormBuilder,
    UntypedFormGroup,
    Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AsyncPipe, NgForOf, NgIf } from '@angular/common';
import { UserService } from '../../../../../core/user/user.service';
import { async, Observable, Subject, takeUntil } from 'rxjs';
import { User } from '../../../../../core/user/user.types';
import { ToastrService } from 'ngx-toastr';
import { UserRoles } from '../../../../../core/role/role.types';
import { Helper } from '../../../../../core/Common/Helper';
import SignaturePad from 'signature_pad';
import { NgxFileDropModule } from 'ngx-file-drop';

@Component({
    selector: 'settings-account',
    templateUrl: './account.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [
        FormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        TextFieldModule,
        MatSelectModule,
        MatOptionModule,
        MatButtonModule,
        NgForOf,
        NgIf,
        AsyncPipe,
        NgxFileDropModule,
    ],
})
export class SettingsAccountComponent implements OnInit {
    accountForm: UntypedFormGroup;
    files: File[] = [];
    schoolLevel = [
        'Self-taugh',
        '1st School Living Certificate ',
        'GCE O Level/ CAP',
        'GCE A Level',
        '1st year Undergraduate',
        '2nd year undergraduate',
        '3rd year undergraduate',
        'Postgraduate +1year',
        'Masters',
        'PhD',
        'Other',
    ];
    selectedFile: File | null = null;
    avatarPreview: string | ArrayBuffer | null = null;
    signatureSrc: string;
    imageSrc: string;
    user$: Observable<User>;
    userInfos: User;
    private _unsubscribeAll: Subject<any> = new Subject<any>();
    /**
     * Constructor
     */
    constructor(
        private _formBuilder: UntypedFormBuilder,
        private _userService: UserService,
        private _changeDetectorRef: ChangeDetectorRef,
        private toastr: ToastrService
    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init 
     */
    ngOnInit(): void {
        //this.signaturePad = new SignaturePad(this.signatureCanvas.nativeElement);

        // Create the form

        this.user$ = this._userService.user$;
        // Subscribe to user changes
        this._userService.user$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((user: User) => {
                this.userInfos = user;
                this.accountForm = this._formBuilder.group({
                    name: [user.name],
                    company: [user.company.name],
                    description: [user.company.description],
                    email: [user.email, Validators.email],
                    companyEmail: [user.company.email, Validators.email],
                    phone: [user.person.mobile_no],
                    country: [user.company.country],
                    language: [user.langage],
                    matrimonial: [user.person.matrimonial_status],
                    educationLavel: [user.person.level_of_education],
                });
                // if (
                //     user.roles.includes(UserRoles.COMPANY_ADMIN) ||
                //     user.roles.includes(UserRoles.COMPANY_EMPLOYEE)
                // ) {
                //     this.accountForm = this._formBuilder.group({
                //         name: [user.name],
                //         company: [user.company.name],
                //         description: [user.company.description],
                //         email: [user.email, Validators.email],
                //         companyEmail: [user.company.email, Validators.email],
                //         phone: [user.person.mobile_no],
                //         country: [user.company.country],
                //         language: [user.langage],
                //         matrimonial: [user.person.matrimonial_status],
                //         educationLavel: [user.person.level_of_education],

                //     });
                // }
                // if (user.roles.includes(UserRoles.INSTITUTION_ADMIN)) {
                //     this.imageSrc = user.institution.customization.logo;
                //     this.signatureSrc =
                //         user.institution.customization.signature;
                //     this.accountForm = this._formBuilder.group({
                //         name: [user.name],
                //         company: [user.institution.name],
                //         description: [user.institution.description],
                //         email: [user.email, Validators.email],
                //         logo: [user.institution.customization.logo],
                //         signature: [user.institution.customization.signature],
                //         companyEmail: [
                //             user.institution.email,
                //             Validators.email,
                //         ],

                //         language: [user.langage],

                //     });
                // }

                // Mark for check
                this._changeDetectorRef.markForCheck();
            });
    }

    private initializeForm(userData: any): void {
        this.userInfos = userData.user;
        this.usagerInfos = userData.usager;
        this.compagnyInfos= userData.compagny;
        
        // Recuperation of avatar
        this.avatarPreview = userData.user.avatar;

        this.accountForm = this._formBuilder.group({
            user: this._formBuilder.group({
                name: [userData.user.name, [Validators.required]],
                email: [userData.user.email, [Validators.required, Validators.email]],
                avatar: [userData.user.avatar],
            }),

            usager: this._formBuilder.group({
                _id: [userData.usager._id],
                profil_id: [userData.usager.profil_id],
                mobile_no: [userData.usager.mobile_no],
                level_of_education: [userData.usager.level_of_education],
                matrimonial_status: [userData.usager.matrimonial_status],
                function: [userData.usager.function]
            }),

            company: this._formBuilder.group({
                _id: [userData.company._id],
                name: [userData.company.name],
                status: [userData.company.status],
                logo: [userData.company.customization?.logo || ''],
                signature: [userData.company.customization?.signature]
            })
        });

        this._changeDetectorRef.markForCheck();
    }

    onSubmit(): void {
        if (this.accountForm.valid && this.userInfos?.id) {
            const formValue = this.accountForm.value;
            
            const payload = {
                    name: formValue.user.name,
                    email: formValue.user.email,
                    avatar: this.avatarPreview,
                    function: formValue.usager.function,
                    level_of_education: formValue.usager.level_of_education,
                    matrimonial_status: formValue.usager.matrimonial_status,
                    mobile_no: formValue.usager.mobile_no
            };
            console.log('payload :', payload)
    
            this._userService.updateUser(this.userInfos.id, payload)
                .pipe(
                    takeUntil(this._unsubscribeAll),
                    catchError((error) => {
                        this.toastr.error(error.message || 'Update failed');
                        throw error;
                    })
                )
                .subscribe({
                    next: () => {
                        this.toastr.success('Profile updated successfully');
                        this._userService.getMe(this.userInfos.id)
                            .pipe(take(1))
                            .subscribe(() => {
                                window.location.reload();
                            });
                    }
                });
        } else {
            this.toastr.warning('Please fill all required fields correctly');
        }
    }
    

    ngOnDestroy(): void {
        // Pass undefined as value when completing
        this._unsubscribeAll.next(undefined);
        this._unsubscribeAll.complete();
    }
    
    // Helper method to get detailed form validation errors
    private getFormValidationErrors(): any {
        const errors = {};
        Object.keys(this.accountForm.controls).forEach(key => {
            const controlErrors = this.accountForm.get(key)?.errors;
            if (controlErrors != null) {
                errors[key] = controlErrors;
            }
        });
        return errors;
    }

    onFileSelected(event: Event) {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (file) {
            this.selectedFile = file;
    
            // Générer un aperçu de l'image
            const reader = new FileReader();
            reader.onload = () => {
                this.avatarPreview = reader.result;
            };
            reader.readAsDataURL(file);
    
            // Mettre à jour le champ avatar dans le formulaire
            this.accountForm.get('user.avatar')?.setValue(file);
        }
    }

    onFileSelectedToSignature(event: any): void {
        const file: File = event.target.files[0];
        if (file) {
            // Vérifier si le fichier est bien une image
            if (!file.type.startsWith('image/')) {
                console.error("Le fichier sélectionné n'est pas une image.");
                return;
            }
            Helper.uploadImage(file)
                .then((base64Image) => {
                    this.signatureSrc = base64Image;
                    console.log(this.signatureSrc);
                })
                .catch((error) => {
                    console.error(
                        "Erreur lors de l'upload de l'image :",
                        error
                    );
                });
        }
    }

    public dropped(files: File[]) {
        this.files = files;
    }

    public upload() {
        const formData = new FormData();
        this.files.forEach((file) => formData.append('files', file));
    }

    // hasRole(role) {
    //     return this.userInfos.roles.includes(role);
    // }

    protected readonly async = async;
    protected readonly UserRoles = UserRoles;
}
