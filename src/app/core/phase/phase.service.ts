import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Phase } from './phase.types';

@Injectable({
    providedIn: 'root',
})
export class PhaseService {
    private pathPhase = 'phase';

    constructor(private _httpClient: HttpClient) {}

    getPhaseWithStep(): Observable<Phase> {
        return this._httpClient.get<Phase>(
            `${environment.apiBackOffice}/${this.pathPhase}/with-steps`
        );
    }
}
