import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { User } from 'app/core/user/user.types';
import { catchError, map, Observable, ReplaySubject, tap, throwError } from 'rxjs';
import { catchError, map, Observable, ReplaySubject, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
    private _user: ReplaySubject<User> = new ReplaySubject<User>(1);
    pathUser = '/user';
    private _userValue: User;

    /**
     * Constructor
     */
    constructor(private _httpClient: HttpClient) {}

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
        // Store the value
        this._user.next(value);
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
     * Get the current logged in user data
     */
    get(): Observable<User> {
        return this._httpClient.get<User>('api/common/user').pipe(
            tap((user) => {
                this._user.next(user);
            })
        );
    }

    /**
     * Update the user
     *
     * @param userId
     * @param datas
     */
    update(userId, datas): Observable<any> {
        return this._httpClient
            .patch<User>(
                environment.api + this.pathUser + '/update/' + userId,
                datas
            )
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
                console.log('User updated successfully:', response);
                return response;
            }),
            catchError((error: any) => {
                console.error('Error updating user:', error);
                return throwError(() => new Error(error?.error?.message || 'An unexpected error occurred.'));
            })
        );
    }


        /**
         * Update the user
         *
         * @param userId
         * @param datas
         */
        getMe(userId: string): Observable<any> {
            const url = `${environment.api}/user/me/${userId}`;
            return this._httpClient.get(url).pipe(
                map((response: any) => {
                    console.log('User updated successfully:', response);
                    return response;
                }),
                catchError((error: any) => {
                    console.error('Error updating user:', error);
                    return throwError(() => new Error(error?.error?.message || 'An unexpected error occurred.'));
                })
            );
        }

}
