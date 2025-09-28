// FILE: dashboards/group1-dashboard.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError, forkJoin } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from 'environments/environment';
import { AuthService } from 'app/core/auth/auth.service';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';

// Define a clear structure for the dashboard's state.
export interface Group1DashboardState {
  isLoading: boolean;
  error: string | null;
  overview: any | null;
  leaveNoOneBehind: any | null;
  genderDistribution: any | null;
  recentPrograms: any[] | null;
  averageIndex: any | null;
  imprintScores: any | null;
  geographicDistribution: any | null;
  resourcesNeeds: any | null;
}

@Injectable({
  providedIn: 'root',
})
export class Group1DashboardService {
  // A private BehaviorSubject to hold the current state.
  private _state = new BehaviorSubject<Group1DashboardState>({
    isLoading: false,
    error: null,
    overview: null,
    leaveNoOneBehind: null,
    genderDistribution: null,
    recentPrograms: null,
    averageIndex: null,
    imprintScores: null,
    geographicDistribution: null,
    resourcesNeeds: null,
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

    const userOrganisationId = this._authService.userOrganisationId; // Use userOrganisationId for institutions
    if (!userOrganisationId) {
      this._updateState({ isLoading: false, error: 'Organization ID not found.' });
      return;
    }

    // Use forkJoin to run all API calls in parallel
    forkJoin({
      overview: this._getOverview(userOrganisationId),
      leaveNoOneBehind: this._getLeaveNoOneBehind(userOrganisationId),
      genderDistribution: this._getGenderDistribution(userOrganisationId),
      recentPrograms: this._getRecentPrograms(userOrganisationId),
      averageIndex: this._getAverageIndex(userOrganisationId),
      imprintScores: this._getImprintScores(userOrganisationId),
      geographicDistribution: this._getGeographicDistribution(userOrganisationId),
      resourcesNeeds: this._getResourcesNeeds(userOrganisationId),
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
          overview: response.overview.data,
          leaveNoOneBehind: response.leaveNoOneBehind.data,
          genderDistribution: response.genderDistribution.data,
          recentPrograms: response.recentPrograms.data?.slice(0, 5) || [], // Limit to 5 programs
          averageIndex: response.averageIndex.data,
          imprintScores: response.imprintScores.data,
          geographicDistribution: response.geographicDistribution.data,
          resourcesNeeds: response.resourcesNeeds.data,
        });
      });
  }

  // --- Private methods for individual API calls ---

  private _getOverview(userOrganisationId: string): Observable<any> {
    const apiUrl = `${environment.api}dashboard-institution/overview/${userOrganisationId}`;
    return this._httpClient.get(apiUrl);
  }

  private _getLeaveNoOneBehind(userOrganisationId: string): Observable<any> {
    const apiUrl = `${environment.api}dashboard-institution/leave-no-one-behind/${userOrganisationId}`;
    return this._httpClient.get(apiUrl);
  }

  private _getGenderDistribution(userOrganisationId: string): Observable<any> {
    const apiUrl = `${environment.api}dashboard-institution/gender-distribution/${userOrganisationId}`;
    return this._httpClient.get(apiUrl);
  }

  private _getRecentPrograms(userOrganisationId: string): Observable<any> {
    const apiUrl = `${environment.api}dashboard-institution/programs/${userOrganisationId}`;
    return this._httpClient.get(apiUrl);
  }

  private _getAverageIndex(userOrganisationId: string): Observable<any> {
    const apiUrl = `${environment.api}dashboard-institution/average-index/${userOrganisationId}`;
    return this._httpClient.get(apiUrl);
  }

  private _getImprintScores(userOrganisationId: string): Observable<any> {
    const apiUrl = `${environment.api}dashboard-institution/imprint-scores-distribution/${userOrganisationId}`;
    return this._httpClient.get(apiUrl);
  }

  private _getGeographicDistribution(userOrganisationId: string): Observable<any> {
    const apiUrl = `${environment.api}dashboard-institution/geographic-distribution/${userOrganisationId}`;
    return this._httpClient.get(apiUrl);
  }

  private _getResourcesNeeds(userOrganisationId: string): Observable<any> {
    const apiUrl = `${environment.api}dashboard-institution/resources-requests-analysis/${userOrganisationId}`;
    return this._httpClient.get(apiUrl);
  }

  // --- Helper method to update the state ---
  private _updateState(patch: Partial<Group1DashboardState>): void {
    this._state.next({ ...this._state.getValue(), ...patch });
  }
}
