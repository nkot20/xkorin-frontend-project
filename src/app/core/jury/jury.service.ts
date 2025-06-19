import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class JuryService {
    private apiUrl = environment.api;
    constructor(private _httpClient: HttpClient) {}

    /**
     * Accepte une invitation au jury
     * @param token Token d'invitation
     * @returns Observable avec la réponse d'acceptation
     */
    acceptInvitation(token: string): Observable<any> {
        return this._httpClient.post(
            `${this.apiUrl}jury/invitation/${token}/accept`,
            {}
        );
    }
}
