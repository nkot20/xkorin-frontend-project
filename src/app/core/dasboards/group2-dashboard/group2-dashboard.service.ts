// FILE: dashboards/group2-dashboard.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError, forkJoin } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'environments/environment';
import { AuthService } from 'app/core/auth/auth.service';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';

// Define a clear structure for the dashboard's state.
export interface Group2DashboardState {
  isLoading: boolean;
  error: string | null;
  stats: any | null;
  appliedPrograms: any[] | null;
  lastConfidenceIndex: any | null;
  phaseData: any | null;
  resourceNeeds: any | null;
}

@Injectable({
  providedIn: 'root',
})
export class Group2DashboardService {
  // A private BehaviorSubject to hold the current state.
  private _state = new BehaviorSubject<Group2DashboardState>({
    isLoading: false,
    error: null,
    stats: null,
    appliedPrograms: null,
    lastConfidenceIndex: null,
    phaseData: null,
    resourceNeeds: null,
  });

  // A public observable for components to subscribe to.
  public readonly state$ = this._state.asObservable();

  constructor(
    private _httpClient: HttpClient,
    private _authService: AuthService,
    private _errorHandlingService: ErrorHandlingService
  ) {}

  // --- Main public method to load all dashboard data ---
  loadAllDashboardData(): void {
    this._updateState({ isLoading: true, error: null });

    const usagerId = this._authService.usagerId;
    if (!usagerId) {
      this._updateState({ isLoading: false, error: 'User ID not found.' });
      return;
    }

    // Use forkJoin to run all API calls in parallel, including the new ones.
    forkJoin({
      stats: this._getStats(usagerId),
      programs: this._getAppliedPrograms(usagerId),
      phaseData: this._getPhaseData(usagerId),
      resourceNeeds: this._getResourceNeeds(usagerId),
      // confidenceIndex: this._getLastConfidenceIndex(usagerId),
    })
      .pipe(
        catchError((error) => {
          const processedError = this._errorHandlingService.processError(error);
          this._updateState({ isLoading: false, error: processedError.message });
          return throwError(() => processedError);
        })
      )
      .subscribe((response) => {
        // When all calls are successful, update the state with ALL the data.
        this._updateState({
          isLoading: false,
          error: null,
          stats: response.stats.data,
          appliedPrograms: response.programs,
          phaseData: response.phaseData,
          resourceNeeds: response.resourceNeeds.data,
          // lastConfidenceIndex: response.confidenceIndex,
        });
      });
  }

  // --- Private methods for individual API calls ---

  private _getStats(usagerId: string): Observable<any> {
    const apiUrl = `${environment.api}dashboard-usager/stats/${usagerId}`;
    return this._httpClient.get(apiUrl);
  }

  // Method to get applied programs
  private _getAppliedPrograms(usagerId: string): Observable<any[]> {
    const apiUrl = `${environment.api}dashboard-usager/applied-programs/${usagerId}`;
    return this._httpClient.get(apiUrl).pipe(map((response: any) => response.data));
  }

  // Method to get phase data for the chart
  private _getPhaseData(usagerId: string): Observable<any> {
    // For now, we'll create mock data based on the applied programs
    // In a real scenario, you might have a specific API endpoint for phase data
    return this._httpClient
      .get(`${environment.api}dashboard-usager/applied-programs/${usagerId}`)
      .pipe(
        map((response: any) => {
          // Process the applied programs to create phase data
          const programs = response.data || [];
          return this._processPhaseData(programs);
        })
      );
  }

  // Helper method to process phase data from applied programs
  private _processPhaseData(programs: any[]): any {
    // Mock data structure based on the chart image
    const phaseData = {
      phases: [
        { name: 'PHASE 1', me: 8, average: 14 },
        { name: 'PHASE 2', me: 6, average: 4 },
        { name: 'PHASE 3', me: 2, average: 2 },
        { name: 'PHASE 4', me: 0, average: 1 },
      ],
      maxValue: 16,
    };

    // In a real implementation, you would analyze the programs array
    // to determine the actual phase distribution
    // For now, we return the mock data structure
    return phaseData;
  }

  // Method to get resource needs data
  private _getResourceNeeds(usagerId: string): Observable<any> {
    const apiUrl = `${environment.api}dashboard-usager/resource-needs/${usagerId}`;
    return this._httpClient.get(apiUrl);
  }

  // // Method to get the last confidence index
  // private _getLastConfidenceIndex(usagerId: string): Observable<any> {
  //   const apiUrl = `${environment.api}dashboard-usager/last-confidence-index/${usagerId}`;
  //   return this._httpClient.get(apiUrl);
  // }

  // --- Helper method to update the state ---
  private _updateState(patch: Partial<Group2DashboardState>): void {
    this._state.next({ ...this._state.getValue(), ...patch });
  }
}
