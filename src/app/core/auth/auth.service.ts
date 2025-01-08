import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { UserService } from 'app/core/user/user.service';
import { catchError, Observable, of, switchMap, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private _authenticated: boolean = false;

    /**
     * Constructor
     */
    constructor(
        private _httpClient: HttpClient,
        private _userService: UserService
    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Setter & getter for access token
     */
    set accessToken(token: string) {
        localStorage.setItem('accessToken', token);
    }

    get accessToken(): string {
        return localStorage.getItem('accessToken') ?? '';
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Forgot password
     *
     * @param email
     */
    forgotPassword(email: string): Observable<any> {
        return this._httpClient.post(
            environment.apiAuth + 'auth/forgot-password',
            email
        );
    }

    /**
     * Reset password
     *
     * @param password
     */
    resetPassword(password: string): Observable<any> {
        return this._httpClient.post(
            environment.apiAuth + 'auth/reset-password',
            password
        );
    }

    /**
     * Sign in
     *
     * @param credentials
     */
    signIn(credentials: { email: string; password: string }): Observable<any> {
        // Throw error, if the user is already logged in
        if (this._authenticated) {
            return throwError('User is already logged in.');
        }

        return this._httpClient
            .post(environment.apiAuth + 'auth/signin', credentials)
            .pipe(
                switchMap((response: any) => {
                    // Store the access token in the local storage
                    this.accessToken = response.access_token;

                    // Set the authenticated flag to true
                    this._authenticated = true;

                    // Store the user on the user service
                    this._userService.user = response.user;

                    // if (this.hasRole(response.user.role, 5))
                    //     localStorage.setItem(
                    //         '%institution%',
                    //         response.user.institution._id
                    //     );

                    // Return a new observable with the response
                    return of(response);
                    // console.log(response);
                })
            );
    }

    /**
     * Sign in using the access token
     */
    signInUsingToken(): Observable<any> {
        return this._httpClient
            .post(
                environment.apiAuth + 'auth/sign-in-with-token',
                {
                    accessToken: this.accessToken, // Request body
                },
                {
                    headers: {
                        Authorization: `Bearer ${this.accessToken}`, // Token in the header
                        'Accept-Language': 'fr', // Language preference (it must change)
                    },
                }
            )
            .pipe(
                catchError((error) => {
                    console.error('Sign-in using token failed:', error);
                    return of(false); // Return false in case of an error
                }),
                switchMap((response: any) => {
                    if (response.access_token) {
                        this.accessToken = response.access_token; // Update the access token
                    }
                    if (response.user) {
                        this._authenticated = true; // Set the authenticated state to true
                        this._userService.user = response.user; // Update the user service with user data
                    }
                    return of(true); // Return true on successful sign-in
                })
            );
    }

    /**
     * Sign out
     */
    signOut(): Observable<any> {
        // Remove the access token from the local storage
        localStorage.removeItem('accessToken');
        localStorage.removeItem('%institution%');
        localStorage.removeItem('dfsmlmjlk');
        localStorage.removeItem('fskflsqfdsf');
        localStorage.removeItem('exam');
        localStorage.removeItem('smfjskflsssf5489oop');
        // Set the authenticated flag to false
        this._authenticated = false;

        // Return the observable
        return of(true);
    }

    /**
     * Sign up step 2
     *
     * @param user
     */
    signUp(user: {
        username: string;
        email: string;
        password: string;
        company: string;
        profil: string;
        subcategory: string;
        agreements: boolean;
    }): Observable<any> {
        console.log('Sign Up Data:', user);

        return this._httpClient
            .post(environment.apiAuth + 'auth/signup', user)
            .pipe(
                tap((response) => {
                    console.log('Sign Up Response:', response);
                }),
                catchError((error) => {
                    console.error('Error in Sign Up:', error);
                    if (error.error && error.error.length > 0) {
                        console.error('Backend Error:', error.error[0]);
                    }
                    return of(false);
                })
            );
    }

    /**
     * Sign up step 3
     *
     * @param token
     */
    confirmEmail(token: string): Observable<any> {
        const headers = new HttpHeaders().set('x-access-token', token);

        return this._httpClient.post(
            environment.apiAuth + 'auth/confirm-email',
            {}, // if we dont have a body
            { headers }
        );
    }

    /**
     * Unlock session
     *
     * @param credentials
     */
    unlockSession(credentials: {
        email: string;
        password: string;
    }): Observable<any> {
        return this._httpClient.post('api/auth/unlock-session', credentials);
    }

    /**
     * Check the authentication status
     */
    check(): Observable<boolean> {
        // Check if the user is logged in
        if (this._authenticated) {
            return of(true);
        }

        // Check the access token availability
        if (!this.accessToken) {
            return of(false);
        }

        // Check the access token expire date
        if (AuthUtils.isTokenExpired(this.accessToken)) {
            return of(false);
        }

        // If the access token exists, and it didn't expire, sign in using it
        return this.signInUsingToken();
    }

    // hasRole(roles, role) {

    //     if (!Array.isArray(roles)) {
    //         throw new Error('Le premier argument doit être un tableau.');
    //     }

    //     return roles.includes(role);
    // }
}
