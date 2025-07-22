import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { UserService } from 'app/core/user/user.service';
import { catchError, map, Observable, of, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../user/user.types';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private _authenticated: boolean = false;

    /**
     * Constructor
     */
    constructor(
        private readonly _httpClient: HttpClient,
        private readonly _userService: UserService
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
    /**
     * Getter for userId
     */
    get userId(): string {
        return localStorage.getItem('userId') ?? '';
    }

    /**
     * Getter for user
     */
    get user(): User {
        return JSON.parse(localStorage.getItem('user') ?? '{}');
    }

    /**
     * Getter for usagerId
     */
    get usagerId(): string {
        return localStorage.getItem('usagerId') ?? '';
    }

    /**
     * Getter for institutionId
     */
    get institutionId(): string {
        return localStorage.getItem('institutionId') ?? '';
    }

    /**
     * Getter for juryId
     */
    get juryId(): string {
        return localStorage.getItem('juryId') ?? '';
    }

    /**
     * Get current user data from localStorage
     */
    getCurrentUser(): any {
        const userString = localStorage.getItem('user');
        return userString ? JSON.parse(userString) : null;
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
            { email }
        );
    }

    /**
     * Change Forgot password
     *
     * @param newPassword
     */
    ResetforgotPassword(token: string, newPassword: string): Observable<any> {
        return this._httpClient.post(
            environment.apiAuth + 'auth/confirm-password-reset',
            { token, newPassword }
        );
    }

    /**
     * Reset password
     *
     * @param password
     */

    resetPassword(payload: {
        email: string;
        oldPassword: string;
        newPassword: string;
    }): Observable<any> {
        return this._httpClient.post(
            environment.apiAuth + 'auth/reset-password',
            payload
        );
    }

    /**
     * Change temporary password
     *
     * @param password
     */

    ChangeTemporaryPassword(payload: {
        email: string;
        temporaryPassword: string;
        newPassword: string;
    }): Observable<any> {
        return this._httpClient.post(
            environment.apiAuth + 'auth/change-temporary-password',
            payload
        );
    }

    /**
     * Update the user
     *
     * @param userId
     * @param datas
     */
    updateUser(userId: string, payload: Record<string, any>): Observable<any> {
        const url = `${environment.apiAuth}/update/${userId}`;
        return this._httpClient.post(url, payload).pipe(
            map((response: any) => {
                return response;
            }),
            catchError((error: any) => {
                return throwError(
                    () =>
                        new Error(
                            error?.error?.message ||
                                'An unexpected error occurred.'
                        )
                );
            })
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
                    // Merge isTemporaryPassword into the user object
                    const enrichedUser = {
                        ...response.user,
                        isTemporaryPassword: response.isTemporaryPassword,
                    };

                    // Store enriched user in local storage
                    localStorage.setItem('user', JSON.stringify(enrichedUser));
                    localStorage.setItem('userId', response.user._id);
                    localStorage.setItem('usagerId', response.user.usagerId);
                    localStorage.setItem(
                        'institutionId',
                        response.user.institutionId
                    );
                    localStorage.setItem('juryId', response.user.juryId);
                    localStorage.setItem('accessToken', response.access_token);

                    // Set the authenticated flag to true
                    this._authenticated = true;

                    // Store the enriched user in the UserService
                    this._userService.user = enrichedUser;

                    // Return the full response
                    return of(response);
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
        localStorage.removeItem('institutionId');
        localStorage.removeItem('usagerId');
        localStorage.removeItem('userId');
        localStorage.removeItem('juryId');
        localStorage.removeItem('user');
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
        gender: string;
    }): Observable<any> {
        return this._httpClient.post(environment.apiAuth + 'auth/signup', user);
    }

    /**
     * Sign up step 3
     *
     * @param token
     */
    confirmEmail(token: string): Observable<any> {
        const headers = new HttpHeaders().set('x-access-token', token);

        return this._httpClient
            .post(environment.apiAuth + 'auth/confirm-email', {}, { headers })
            .pipe(
                map((response) => {
                    return response;
                }),
                catchError((error) => {
                    return throwError(error);
                })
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
}
