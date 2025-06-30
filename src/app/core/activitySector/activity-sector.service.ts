import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ActivitySectorResponse } from './activity-sector.types';
import { environment } from 'environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ActivitySectorService {
  private api = environment.api;
  private pathActivitySector = 'activity-sectors';

  constructor(private http: HttpClient) {}

  /**
   * Get activity sectors by program
   * @param programId - The program ID
   * @returns Observable<ActivitySectorResponse>
   */
  getActivitySectorsByProgram(programId: string): Observable<ActivitySectorResponse> {
    return this.http.get<ActivitySectorResponse>(`${this.api}activity-sectors/program/${programId}`);
  }
} 