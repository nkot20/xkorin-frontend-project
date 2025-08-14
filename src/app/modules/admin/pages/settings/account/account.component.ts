import { TextFieldModule } from '@angular/cdk/text-field';
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    ElementRef,
    HostBinding,
    OnDestroy,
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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { AsyncPipe, NgClass, NgForOf, NgIf } from '@angular/common';
import { UserComponent } from 'app/layout/common/user/user.component';
import { UserService } from '../../../../../core/user/user.service';
import { async, catchError, EMPTY, Observable, Subject, take, takeUntil } from 'rxjs';
import { User } from '../../../../../core/user/user.types';
import { ToastrService } from 'ngx-toastr';
import { UserRoles } from '../../../../../core/role/role.types';
import { Helper } from '../../../../../core/Common/Helper';
import SignaturePad from 'signature_pad';
import { NgxFileDropModule } from 'ngx-file-drop';
import { AuthService } from 'app/core/auth/auth.service';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDrawer, MatSidenavModule } from '@angular/material/sidenav';
import { FuseMediaWatcherService } from '@fuse/services/media-watcher';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Component({
    selector: 'settings-account',
    templateUrl: './account.component.html',
    styleUrls: ['./account.component.scss'],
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
        MatDatepickerModule,
        MatNativeDateModule,
        NgForOf,
        NgIf,
        NgClass,
        AsyncPipe,
        NgxFileDropModule,
        MatSnackBarModule,
        MatTooltipModule,
        MatAutocompleteModule,
        MatSidenavModule,
        UserComponent,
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
    selectedLogo: File | null = null;
    selectedSignature: File | null = null;
    avatarPreview: string | ArrayBuffer | null = null;
    logoPreview: string | ArrayBuffer | null = null;
    signatureSrc: string;
    imageSrc: string;
    user$: Observable<User>;
    userInfos: User;
    usagerInfos:any;
    compagnyInfos: any;
    isLoading = false;
    isSaving = false;
    
    // User type detection
    isInstitutionUser = false;
    userType: 'usager' | 'institution' = 'usager';
    
    @HostBinding('class.institution-user')
    get hostClassInstitution(): boolean {
        return this.isInstitutionUser;
    }

    // Geolocation properties
    isGeolocationSupported = false;
    isLocating = false;
    geolocationPermissionStatus: string = 'unknown';
    currentCoordinates: number[] | null = null;
    locationError: string | null = null;

    // Autocomplete properties for user location
    userLocationSuggestions: any[] = [];
    isLoadingUserLocationSuggestions = false;
    userLocationQuery = '';

    // Autocomplete properties for company address
    companyAddressSuggestions: any[] = [];
    isLoadingCompanyAddressSuggestions = false;
    companyAddressQuery = '';

    private readonly _unsubscribeAll: Subject<any> = new Subject<any>();
    /**
     * Constructor
     */
    constructor(
        private readonly _formBuilder: UntypedFormBuilder,
        private readonly _userService: UserService,
        private readonly _changeDetectorRef: ChangeDetectorRef,
        private readonly toastr: ToastrService,
        private readonly _httpClient: HttpClient,
        private readonly _fuseMediaWatcherService: FuseMediaWatcherService
    ) {

    }

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init 
     */
    ngOnInit(): void {
        this.isLoading = true;

        // Detect user type based on localStorage
        this.detectUserType();

        // Check geolocation support
        this.initializeGeolocation();

        // Subscribe to user data stream
        this._userService.user$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(user => {
                if (user?.id) {
                    this._userService.getMe(user.id)
                        .pipe(takeUntil(this._unsubscribeAll))
                        .subscribe({
                            next: (response: User) => {
                                this.initializeForm(response);
                                this.isLoading = false;
                                this._changeDetectorRef.markForCheck();
                            },
                            error: (error) => {
                                this.toastr.error('Erreur lors du chargement des données utilisateur');
                                this.isLoading = false;
                                this._changeDetectorRef.markForCheck();
                            }
                        });
                }
            });
    }

    /**
     * Detect user type based on localStorage data
     */
    private detectUserType(): void {
        const institutionId = localStorage.getItem('institutionId');
        const usagerId = localStorage.getItem('usagerId');
        
        if (institutionId && !usagerId) {
            this.userType = 'institution';
            this.isInstitutionUser = true;
        } else {
            this.userType = 'usager';
            this.isInstitutionUser = false;
        }
        
        console.log('User type detected:', this.userType);
        this._changeDetectorRef.markForCheck();
    }

    private initializeForm(userData: any): void {
        this.userInfos = userData.user;
        this.usagerInfos = userData.usager;
        this.compagnyInfos = userData.company;
        
        // avatar recovery
        this.avatarPreview = userData.user.avatar;
        this.logoPreview = userData.company.customization?.logo;
        this.signatureSrc = userData.company.customization?.signature;

        this.accountForm = this._formBuilder.group({
            user: this._formBuilder.group({
                name: [userData.user.name, [Validators.required]],
                email: [userData.user.email, [Validators.required, Validators.email]],
                avatar: [userData.user.avatar],
                status: [userData.user.status || 'Active'],
                gender: [userData.user.gender],
                mobile_no: [userData.user.mobile_no],
                country_code: [userData.user.country_code],
                user_address: [userData.user.user_address]
            }),

            usager: this._formBuilder.group({
                _id: [userData.usager._id],
                profil_id: [userData.usager.profil_id],
                mobile_no: [userData.usager.mobile_no],
                level_of_education: [userData.usager.level_of_education],
                matrimonial_status: [userData.usager.matrimonial_status],
                function: [userData.usager.function],
                birthdate: [userData.usager.birthdate ? new Date(userData.usager.birthdate) : null],
                gender: [userData.usager.gender],
                location: this._formBuilder.group({
                    name: [userData.usager.location?.name || ''],
                    coordinates: this._formBuilder.group({
                        type: [userData.usager.location?.coordinates?.type || 'Point'],
                        coordinates: [userData.usager.location?.coordinates?.coordinates || []]
                    })
                })
            }),

            company: this._formBuilder.group({
                _id: [userData.company._id],
                name: [userData.company.name],
                email: [userData.company.email],
                status: [userData.company.status],
                phoneNumber: [userData.company.phoneNumber],
                address: [userData.company.address],
                country: [userData.company.country],
                agreements: [userData.company.agreements],
                description: [userData.company.description],
                logo: [userData.company.customization?.logo || ''],
                signature: [userData.company.customization?.signature || '']
            })
        });

        this._changeDetectorRef.markForCheck();
    }

    onSubmit(): void {
        if (this.accountForm.valid && this.userInfos?.id) {
            this.isSaving = true;
            const formValue = this.accountForm.value;
            
            const payload = {
                // User data
                

                name: formValue.user.name,
                email: formValue.user.email,
                avatar: this.avatarPreview,
                status: formValue.user.status,
                gender: formValue.user.gender,
                mobile_no: formValue.user.mobile_no,
                country_code: formValue.user.country_code,
                user_address: formValue.user.user_address,
                
                
                // Usager data
                

                function: formValue.usager.function,
                level_of_education: formValue.usager.level_of_education,
                matrimonial_status: formValue.usager.matrimonial_status,
                birthdate: formValue.usager.birthdate,
                location: formValue.usager.location,
                
                
                // Company data
                
                    //email: formValue.company.email,
                    phoneNumber: formValue.company.phoneNumber,
                    address: formValue.company.address,
                    country: formValue.company.country,
                    description: formValue.company.description,
                    customization: {
                        logo: this.logoPreview,
                        signature: this.signatureSrc
                    }
                
            };
    
            this._userService.updateUser(this.userInfos.id, payload)
                .pipe(
                    takeUntil(this._unsubscribeAll),
                    catchError((error) => {
                        this.isSaving = false;
                        this._changeDetectorRef.markForCheck();
                        this.toastr.error(error.message || 'Échec de la mise à jour');
                        throw error;
                    })
                )
                .subscribe({
                    next: () => {
                        this.isSaving = false;
                        this._changeDetectorRef.markForCheck();
                        this.toastr.success('Profil mis à jour avec succès');
                        this._userService.getMe(this.userInfos.id)
                            .pipe(take(1))
                            .subscribe(() => {
                                window.location.reload();
                            });
                    }
                });
        } else {
            this.toastr.warning('Please fill in all required fields correctly.');
            // Mark all fields as affected to display errors
            this.accountForm.markAllAsTouched();
        }
    }
    

    ngOnDestroy(): void {
        // Pass undefined as value when completing
        this._unsubscribeAll.next(undefined);
        this._unsubscribeAll.complete();
    }

    /**
     * Initialize geolocation support
     */
    private initializeGeolocation(): void {
        this.isGeolocationSupported = 'geolocation' in navigator;
        
        if (this.isGeolocationSupported) {
            // Check permission status
            if ('permissions' in navigator) {
                navigator.permissions.query({ name: 'geolocation' }).then((permissionStatus) => {
                    this.geolocationPermissionStatus = permissionStatus.state;
                    this._changeDetectorRef.markForCheck();
                });
            }
        }
        
        this._changeDetectorRef.markForCheck();
    }

    /**
     * Get current location using HTML5 Geolocation API
     */
    getCurrentLocation(): void {
        if (!this.isGeolocationSupported) {
            this.toastr.error('This browser does not support geolocation');
            return;
        }

        this.isLocating = true;
        this.locationError = null;
        this._changeDetectorRef.markForCheck();

        const options: PositionOptions = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 300000 // 5 minutes
        };

        navigator.geolocation.getCurrentPosition(
            (position) => {
                this.onLocationSuccess(position);
            },
            (error) => {
                this.onLocationError(error);
            },
            options
        );
    }

    /**
     * Handle successful location retrieval
     */
    private onLocationSuccess(position: GeolocationPosition): void {
        const longitude = position.coords.longitude;
        const latitude = position.coords.latitude;
        
        this.currentCoordinates = [longitude, latitude];
        this.isLocating = false;
        this.locationError = null;

        // Update form with coordinates
        const locationGroup = this.accountForm.get('usager.location');
        if (locationGroup) {
            locationGroup.get('coordinates.coordinates')?.setValue([longitude, latitude]);
            locationGroup.get('coordinates.type')?.setValue('Point');
        }

        // Try to get address from coordinates (reverse geocoding)
        this.reverseGeocode(latitude, longitude);

        this.toastr.success('Position obtained successfully');
        this._changeDetectorRef.markForCheck();
    }

    /**
     * Handle location error
     */
    private onLocationError(error: GeolocationPositionError): void {
        this.isLocating = false;
        
        switch (error.code) {
            case error.PERMISSION_DENIED:
                this.locationError = 'Geolocation access has been denied';
                this.geolocationPermissionStatus = 'denied';
                break;
            case error.POSITION_UNAVAILABLE:
                this.locationError = 'Location information is not available';
                break;
            case error.TIMEOUT:
                this.locationError = 'Geolocation request timed out';
                break;
            default:
                this.locationError = 'An unknown error occurred during geolocation';
                break;
        }

        this.toastr.error(this.locationError);
        this._changeDetectorRef.markForCheck();
    }

    /**
     * Reverse geocoding to get address from coordinates
     */
    private reverseGeocode(latitude: number, longitude: number): void {
        // Using a simple reverse geocoding service (you can replace with Google Maps or other services)
        const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=fr`;
        
        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data && data.city && data.countryName) {
                    const address = `${data.city}, ${data.countryName}`;
                    const locationGroup = this.accountForm.get('usager.location');
                    if (locationGroup) {
                        locationGroup.get('name')?.setValue(address);
                    }
                    this._changeDetectorRef.markForCheck();
                }
            })
            .catch(error => {
                
            });
    }

    /**
     * Clear location data
     */
    clearLocation(): void {
        this.currentCoordinates = null;
        this.locationError = null;
        
        const locationGroup = this.accountForm.get('usager.location');
        if (locationGroup) {
            locationGroup.get('name')?.setValue('');
            locationGroup.get('coordinates.coordinates')?.setValue([]);
        }
        
        this._changeDetectorRef.markForCheck();
    }

    /**
     * Check if coordinates are valid
     */
    hasValidCoordinates(): boolean {
        const coords = this.accountForm.get('usager.location.coordinates.coordinates')?.value;
        return coords && Array.isArray(coords) && coords.length === 2 && 
               coords[0] !== 0 && coords[1] !== 0;
    }

    /**
     * Get formatted coordinates string
     */
    getFormattedCoordinates(): string {
        const coords = this.accountForm.get('usager.location.coordinates.coordinates')?.value;
        if (coords && Array.isArray(coords) && coords.length === 2) {
            return `${coords[1].toFixed(6)}, ${coords[0].toFixed(6)}`;
        }
        return '';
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
    
            const reader = new FileReader();
            reader.onload = () => {
                this.avatarPreview = reader.result;
            };
            reader.readAsDataURL(file);
    
            this.accountForm.get('user.avatar')?.setValue(file);
        }
    }

    onLogoSelected(event: Event) {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (file) {
            this.selectedLogo = file;
    
            const reader = new FileReader();
            reader.onload = () => {
                this.logoPreview = reader.result;
            };
            reader.readAsDataURL(file);
    
            this.accountForm.get('company.logo')?.setValue(file);
        }
    }

    onFileSelectedToSignature(event: any): void {
        const file: File = event.target.files[0];
        if (file) {
            this.selectedSignature = file;
            
            if (!file.type.startsWith('image/')) {
                
                return;
            }
            
            const reader = new FileReader();
            reader.onload = () => {
                this.signatureSrc = reader.result as string;
                this.accountForm.get('company.signature')?.setValue(this.signatureSrc);
            };
            reader.readAsDataURL(file);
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

    // -----------------------------------------------------------------------------------------------------
    // @ Autocomplete methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Handle user location input for autocomplete
     */
    onUserLocationInput(event: Event): void {
        const target = event.target as HTMLInputElement;
        const query = target.value;
        this.userLocationQuery = query;

        if (query.length >= 3) {
            this.searchUserLocation(query);
        } else {
            this.userLocationSuggestions = [];
            this._changeDetectorRef.markForCheck();
        }
    }

    /**
     * Search user location using Nominatim API
     */
    private searchUserLocation(query: string): void {
        this.isLoadingUserLocationSuggestions = true;
        this._changeDetectorRef.markForCheck();

        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1&accept-language=fr`;

        this._httpClient.get<any[]>(url)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.userLocationSuggestions = data.map(item => ({
                        display_name: item.display_name,
                        lat: parseFloat(item.lat),
                        lon: parseFloat(item.lon),
                        type: item.type,
                        importance: item.importance
                    }));
                    this.isLoadingUserLocationSuggestions = false;
                    this._changeDetectorRef.markForCheck();
                },
                error: (error) => {
                    
                    this.userLocationSuggestions = [];
                    this.isLoadingUserLocationSuggestions = false;
                    this._changeDetectorRef.markForCheck();
                }
            });
    }

    /**
     * Handle user location selection from autocomplete
     */
    onUserLocationSelected(event: any): void {
        const selectedLocation = this.userLocationSuggestions.find(
            location => location.display_name === event.option.value
        );

        if (selectedLocation) {
            // Update coordinates in form
            const locationGroup = this.accountForm.get('usager.location');
            if (locationGroup) {
                locationGroup.get('coordinates.coordinates')?.setValue([selectedLocation.lon, selectedLocation.lat]);
                locationGroup.get('coordinates.type')?.setValue('Point');
            }

            this.currentCoordinates = [selectedLocation.lon, selectedLocation.lat];
            this.toastr.success('Location successfully selected');
            this._changeDetectorRef.markForCheck();
        }
    }

    /**
     * Handle company address input for autocomplete
     */
    onCompanyAddressInput(event: Event): void {
        const target = event.target as HTMLInputElement;
        const query = target.value;
        this.companyAddressQuery = query;

        if (query.length >= 3) {
            this.searchCompanyAddress(query);
        } else {
            this.companyAddressSuggestions = [];
            this._changeDetectorRef.markForCheck();
        }
    }

    /**
     * Search company address using Nominatim API
     */
    private searchCompanyAddress(query: string): void {
        this.isLoadingCompanyAddressSuggestions = true;
        this._changeDetectorRef.markForCheck();

        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1&accept-language=fr`;

        this._httpClient.get<any[]>(url)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe({
                next: (data) => {
                    this.companyAddressSuggestions = data.map(item => ({
                        display_name: item.display_name,
                        lat: parseFloat(item.lat),
                        lon: parseFloat(item.lon),
                        type: item.type,
                        importance: item.importance
                    }));
                    this.isLoadingCompanyAddressSuggestions = false;
                    this._changeDetectorRef.markForCheck();
                },
                error: (error) => {
                    
                    this.companyAddressSuggestions = [];
                    this.isLoadingCompanyAddressSuggestions = false;
                    this._changeDetectorRef.markForCheck();
                }
            });
    }

    /**
     * Handle company address selection from autocomplete
     */
    onCompanyAddressSelected(event: any): void {
        const selectedAddress = this.companyAddressSuggestions.find(
            address => address.display_name === event.option.value
        );

        if (selectedAddress) {
            this.toastr.success('Company address successfully selected');
            this._changeDetectorRef.markForCheck();
        }
    }

    /**
     * Clear user location suggestions
     */
    clearUserLocationSuggestions(): void {
        this.userLocationSuggestions = [];
        this.userLocationQuery = '';
        this._changeDetectorRef.markForCheck();
    }

    /**
     * Clear company address suggestions
     */
    clearCompanyAddressSuggestions(): void {
        this.companyAddressSuggestions = [];
        this.companyAddressQuery = '';
        this._changeDetectorRef.markForCheck();
    }
}
