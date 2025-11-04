import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { NavigationService } from 'app/core/navigation/navigation.service';
import { UserService } from 'app/core/user/user.service';
import { catchError, map, Observable, of, switchMap, tap, throwError } from 'rxjs';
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
    private readonly _userService: UserService,
    private readonly _navigationService: NavigationService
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
   * Getter for organisationId
   */
  get organisationId(): string {
    return localStorage.getItem('organisationId') ?? '';
  }

  /**
   * Getter for userOrganisationId
   */
  get userOrganisationId(): string {
    return localStorage.getItem('userOrganisationId') ?? '';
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
    return this._httpClient.post(environment.apiAuth + 'auth/forgot-password', { email });
  }

  /**
   * Change Forgot password
   *
   * @param newPassword
   */
  ResetforgotPassword(token: string, newPassword: string): Observable<any> {
    return this._httpClient.post(environment.apiAuth + 'auth/confirm-password-reset', {
      token,
      newPassword,
    });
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
    return this._httpClient.post(environment.apiAuth + 'auth/reset-password', payload);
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
    return this._httpClient.post(environment.apiAuth + 'auth/change-temporary-password', payload);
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
          () => new Error(error?.error?.message || 'An unexpected error occurred.')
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
          // Merge isTemporaryPassword and firstLogin into the user object
          const enrichedUser = {
            ...response.user,
            isTemporaryPassword: response.isTemporaryPassword,
            firstLogin: response.firstLogin,
          };

          // Store enriched user in local storage
          localStorage.setItem('user', JSON.stringify(enrichedUser));
          localStorage.setItem('userId', response.user._id);
          localStorage.setItem('userOrganisationId', response.user.userOrganisationId);
          localStorage.setItem('organisationId', response.user.organisationId);
          localStorage.setItem('usagerId', response.user.usagerId);
          localStorage.setItem('role', response.user.role);
          localStorage.setItem('institutionId', response.user.institutionId);
          localStorage.setItem('juryId', response.user.juryId);

          // Store organization separately if it exists in the user object
          if (response.user.organisation) {
            localStorage.setItem('organization', JSON.stringify(response.user.organisation));
          } else if (response.user.organization) {
            // Fallback: try with 'o' instead of 'ou'
            localStorage.setItem('organization', JSON.stringify(response.user.organization));
          }

          // Store firstLogin flag if it's true (from backend)
          if (response.firstLogin === true) {
            localStorage.setItem('firstLogin', 'true');
          } else {
            localStorage.removeItem('firstLogin');
          }

          // Set the authenticated flag to true
          this._authenticated = true;

          // Store the enriched user in the UserService
          this._userService.user = enrichedUser;

          // Reload navigation after successful login
          this._navigationService.get().subscribe();

          // Return the full response
          return of(response);
        })
      );
  }

  /**
   * Refresh Token : call the backend to refresh the session
   */
  refreshToken(): Observable<any> {
    return this._httpClient.post(
      `${environment.apiAuth}auth/token/refresh`,
      {},
      {
        withCredentials: true,
      }
    );
  }

  /**
   * Sign out
   */
  signOut(): Observable<any> {
    // SECURITY: Clear ALL user data immediately, even before server call
    localStorage.removeItem('institutionId');
    localStorage.removeItem('usagerId');
    localStorage.removeItem('userId');
    localStorage.removeItem('juryId');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    localStorage.removeItem('%institution%');
    localStorage.removeItem('dfsmlmjlk');
    localStorage.removeItem('fskflsqfdsf');
    localStorage.removeItem('exam');
    localStorage.removeItem('smfjskflsssf5489oop');

    // Clear ALL localStorage to ensure no data leakage
    localStorage.clear();

    this._authenticated = false;

    // Clear user from UserService to notify components immediately
    this._userService.user = null;

    // SECURITY: Clear navigation cache to prevent showing menu of previous user
    this._navigationService.clearNavigation();

    // Try to call the server, but don't wait for it
    return this._httpClient
      .post(
        environment.apiAuth + 'auth/logout',
        {},
        {
          withCredentials: true,
        }
      )
      .pipe(
        catchError((error) => {
          return of({ success: true });
        })
      );
  }

  /**
   * Session verification: THIS IS THE CORRECTION ADAPTED TO YOUR BACKEND.
   */
  check(): Observable<boolean> {
    if (this._authenticated) {
      return of(true);
    }

    // If we don't even have a userId in localStorage, the session is definitely invalid.
    const storedUserId = this.userId;
    if (!storedUserId) {
      return of(false);
    }

    // First, try to initialize user from localStorage
    const storedUser = this.getCurrentUser();
    if (storedUser && storedUser._id) {
      this._authenticated = true;
      // Update UserService with stored user
      this._userService.user = storedUser;
      return of(true);
    }

    // We use the route that the backend provided you.
    // We base ourselves on the userId from localStorage to build the URL.
    // The SECURITY comes from the fact that this request will fail if the cookie
    // (automatically sent by the browser) is not valid.
    return this._httpClient
      .get<any>(`${environment.api}user/me/${storedUserId}`, {
        withCredentials: true,
      })
      .pipe(
        switchMap((refreshedUser) => {
          // The call succeeded, so the cookie is valid.
          this._authenticated = true;

          // We refresh the data in localStorage with the latest info.
          localStorage.setItem('user', JSON.stringify(refreshedUser.user));
          localStorage.setItem('userId', refreshedUser.user._id);
          localStorage.setItem('usagerId', refreshedUser.usager._id);
          localStorage.setItem('role', refreshedUser.user.role);

          localStorage.setItem('institutionId', refreshedUser.user.institutionId);
          localStorage.setItem('juryId', refreshedUser.user.juryId);

          // Update UserService with refreshed user
          this._userService.user = refreshedUser.user;

          // Reload navigation after session verification
          this._navigationService.get().subscribe();

          return of(true);
        }),
        catchError(() => {
          // The call failed (401), so the cookie is invalid. We disconnect.
          // The signOut() will clean up the localStorage.
          this.signOut().subscribe();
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

    return this._httpClient.post(environment.apiAuth + 'auth/confirm-email', {}, { headers }).pipe(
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
  unlockSession(credentials: { email: string; password: string }): Observable<any> {
    return this._httpClient.post('api/auth/unlock-session', credentials);
  }
}
