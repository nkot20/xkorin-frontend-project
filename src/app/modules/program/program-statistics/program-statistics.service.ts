import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from 'environments/environment';
import { AuthService } from 'app/core/auth/auth.service';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';

// Define a clear structure for the program statistics state
export interface ProgramStatisticsState {
  isLoading: boolean;
  error: string | null;
  statistics: ProgramStatistics | null;
}

export interface ProgramStatistics {
  applicationsReceived: number;
  approvedApplications: number;
  allocatedResource: {
    amount: number;
  };
  programCompletionScore: number;
  programDetails: {
    name: string;
    code: string;
    status: string;
    category: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class ProgramStatisticsService {
  // A private BehaviorSubject to hold the current state
  private _state = new BehaviorSubject<ProgramStatisticsState>({
    isLoading: false,
    error: null,
    statistics: null,
  });

  // A public observable for components to subscribe to
  public readonly state$ = this._state.asObservable();

  constructor(
    private _httpClient: HttpClient,
    private _authService: AuthService,
    private _errorHandlingService: ErrorHandlingService
  ) {}

  // Main public method to load program statistics data
  loadProgramStatistics(programId: string): void {
    this._updateState({ isLoading: true, error: null });

    if (!programId) {
      this._updateState({ isLoading: false, error: 'Program ID not found.' });
      return;
    }

    const apiUrl = `${environment.api}program-stats/stats/${programId}`;

    this._httpClient
      .get<{ success: boolean; data: ProgramStatistics }>(apiUrl)
      .pipe(
        catchError((error) => {
          const processedError = this._errorHandlingService.processError(error);
          this._updateState({ isLoading: false, error: processedError.message });
          return throwError(() => processedError);
        })
      )
      .subscribe((response) => {
        if (response.success) {
          this._updateState({
            isLoading: false,
            error: null,
            statistics: response.data,
          });
        } else {
          this._updateState({
            isLoading: false,
            error: 'Failed to load program statistics',
          });
        }
      });
  }

  // Method to retry loading data
  retryLoad(programId: string): void {
    this.loadProgramStatistics(programId);
  }

  // Helper method to update the state
  private _updateState(patch: Partial<ProgramStatisticsState>): void {
    this._state.next({ ...this._state.getValue(), ...patch });
  }
}
