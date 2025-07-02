import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ActivitySector } from './activity-sector.types';
import { environment } from 'environments/environment';

@Injectable({
    providedIn: 'root',
})
export class ActivitySectorService {
    private apiUrl = environment.api;

    constructor(private http: HttpClient) {}

    /**
     * Get all main activity sectors
     */
    getActivitySectors(): Observable<ActivitySector[]> {
        return this.http
            .get<any>(this.apiUrl + 'activity-sectors/all')
            .pipe(map((response) => response.data as ActivitySector[]));
    }
}
