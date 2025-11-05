import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { User, ProfileCompletionResponse } from 'app/core/user/user.types';
import { catchError, map, Observable, ReplaySubject, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ErrorHandlingService } from '../error/error-handling.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  private _user: ReplaySubject<User> = new ReplaySubject<User>(1);
  pathUser = '/user';
  private _userValue: User;

  /**
   * Constructor
   */
  constructor(
    private _httpClient: HttpClient,
    private _errorHandlingService: ErrorHandlingService
  ) {}

  // -----------------------------------------------------------------------------------------------------
  // @ Accessors
  // -----------------------------------------------------------------------------------------------------

  /**
   * Setter & getter for user
   *
   * @param value
   */
  set user(value: User) {
    this.userValue = value;

    // SECURITY: If setting user to null (logout), completely recreate the ReplaySubject
    // to ensure no cached user data can leak to the next user
    if (value === null) {
      this._user.complete();
      this._user = new ReplaySubject<User>(1);
      this._user.next(null);
    } else {
      // Always create a new object reference to force change detection
      this._user.next(value ? { ...value } : value);
    }
  }

  get user$(): Observable<User> {
    return this._user.asObservable();
  }

  get userValue(): User {
    return this._userValue;
  }

  set userValue(value: User) {
    this._userValue = value;
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * Update the user
   *
   * @param userId
   * @param datas
   */
  update(userId, datas): Observable<any> {
    return this._httpClient
      .patch<User>(environment.api + this.pathUser + '/update/' + userId, datas)
      .pipe(
        map((response) => {
          this._user.next(response);
        })
      );
  }

  /**
   * Update the user
   *
   * @param userId
   * @param datas
   */
  updateUser(userId: string, payload: Record<string, any>): Observable<any> {
    const url = `${environment.api}user/update/${userId}`;
    return this._httpClient.put(url, payload).pipe(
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
   * Update user company/organization data
   *
   * @param userId
   * @param payload
   */
  updateUserCompany(userId: string, payload: Record<string, any>): Observable<any> {
    const url = `${environment.api}user/update/organization/${userId}`;
    return this._httpClient.put(url, payload).pipe(
      map((response: any) => {
        return response;
      }),
      catchError((error: any) => {
        // Use centralized error handling
        const errorInfo = this._errorHandlingService.processError(error);
        return throwError(() => new Error(errorInfo.message));
      })
    );
  }

  /**
   * get the user
   *
   * @param userId
   * @param datas
   */
  getMe(userId: string): Observable<any> {
    const url = `${environment.api}user/me/${userId}`;
    return this._httpClient.get(url).pipe(
      map((response: any) => {
        // Save complete user data to localStorage for the guard service
        if (response && response.data) {
          localStorage.setItem('completeUserData', JSON.stringify(response.data));

          // Also save organization separately if it exists
          if (response.data.organization) {
            localStorage.setItem('organization', JSON.stringify(response.data.organization));
          } else {
            // Try to get organization from response structure
            const data = response.data || response;
            if (data.organization) {
              localStorage.setItem('organization', JSON.stringify(data.organization));
            }
          }
        }
        return response;
      }),
      catchError((error: any) => {
        // Use centralized error handling
        const errorInfo = this._errorHandlingService.processError(error);
        return throwError(() => new Error(errorInfo.message));
      })
    );
  }

  /**
   * Get user profile completion status
   *
   * @param userId
   */
  getProfileCompletion(userId: string): Observable<ProfileCompletionResponse> {
    const url = `${environment.api}user/profile/completion/${userId}`;
    return this._httpClient.get<ProfileCompletionResponse>(url).pipe(
      map((response: ProfileCompletionResponse) => {
        return response;
      }),
      catchError((error: any) => {
        // Use centralized error handling
        const errorInfo = this._errorHandlingService.processError(error);
        return throwError(() => new Error(errorInfo.message));
      })
    );
  }
}
