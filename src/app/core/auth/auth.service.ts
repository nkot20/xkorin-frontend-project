import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { UserService } from 'app/core/user/user.service';
import {
    catchError,
    map,
    Observable,
    of,
    switchMap,
    tap,
    throwError,
} from 'rxjs';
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
            .post(environment.apiAuth + 'auth/signin', credentials, {
                // This tells the browser to handle the cookies from the response.
                withCredentials: true,
            })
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
                    localStorage.setItem('role', response.role);
                    localStorage.setItem(
                        'institutionId',
                        response.user.institutionId
                    );
                    localStorage.setItem('juryId', response.user.juryId);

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
     * Sign out
     */
    signOut(): Observable<any> {
        return this._httpClient
            .get(environment.apiAuth + 'auth/signout', {
                withCredentials: true,
            })
            .pipe(
                tap(() => {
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
                    this._authenticated = false;
                })
            );
    }

    /**
     * Check the authentication status.
     * This is essential for session persistence across page reloads.
     */
    check(): Observable<boolean> {
        // If the authenticated flag is already true, return true
        if (this._authenticated) {
            return of(true);
        }

        // If there's no user data in localStorage, we can be sure they are not logged in.
        if (!this.userId) {
            return of(false);
        }

        // Check for a valid session cookie by making a request to a protected endpoint.
        return this._userService.get().pipe(
            map((userResponse) => {
                // If the request succeeds, the user has a valid session.
                this._authenticated = true;
                // Ensure local user data is up-to-date
                localStorage.setItem('user', JSON.stringify(userResponse));
                localStorage.setItem('userId', userResponse.id);
                return true;
            }),
            catchError(() => {
                // If the request fails (e.g., 401), the session is invalid.
                this._authenticated = false;
                // Clean up any stale data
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
                return of(false);
            })
        );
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
        type: string;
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
}
