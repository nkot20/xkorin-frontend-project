import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable, of, switchMap } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class JuryService {
    private apiUrl = environment.api;
    constructor(private _httpClient: HttpClient) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Getter for the program jury
     */
    get programJury(): string {
        return localStorage.getItem('programJury') ?? '';
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Accepts a jury invitation
     * @param token Invitation token
     * @returns Observable with the acceptance response
     */

    acceptInvitation(token: string): Observable<any> {
        return this._httpClient
            .post(`${this.apiUrl}jury/invitation/${token}/accept`, {})
            .pipe(
                switchMap((response: any) => {
                    // Store enriched user in local storage

                    localStorage.setItem(
                        'programJury',
                        JSON.stringify(response.data.program)
                    );
                    localStorage.setItem('roleJury', response.data.roles);

                    // Return the full response
                    return of(response);
                })
            );
    }
}
