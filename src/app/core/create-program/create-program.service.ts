import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'environments/environment';
import { BehaviorSubject, catchError, Observable, tap, throwError } from 'rxjs';

// Define an interface for the complete program data structure
export interface ProgramData {
  step1: any;
  step2: any;
  step3: any;
  step4: any;
  step5: any;
  organizationId: string | null;
}

const EMPTY_PROGRAM: ProgramData = {
  step1: null,
  step2: null,
  step3: null,
  step4: null,
  step5: null,
  organizationId: null,
};

export interface ProgramSubmissionState {
  isLoading: boolean;
  error: string | null;
  program: any | null; // To hold the successful response
}
@Injectable({
  providedIn: 'root',
})
export class ProgramCreationService {
  // A private BehaviorSubject to hold the current state, just like in the example
  private readonly _state = new BehaviorSubject<ProgramSubmissionState>({
    isLoading: false,
    error: null,
    program: null,
  });

  // A single public observable for components to subscribe to
  public readonly state$ = this._state.asObservable();

  // BehaviorSubject to keep the state of the program being created
  private programDataSource = new BehaviorSubject<ProgramData>(EMPTY_PROGRAM);
  public programData$ = this.programDataSource.asObservable();

  constructor(private _httpClient: HttpClient) {}

  // Update the data for a specific step
  public setStepData(step: keyof ProgramData, data: any): void {
    const currentProgramData = this.programDataSource.getValue();
    const updatedProgramData = {
      ...currentProgramData,
      [step]: data,
    };
    this.programDataSource.next(updatedProgramData);
  }

  // Retrieve the current program data
  public getProgramData(): ProgramData {
    return this.programDataSource.getValue();
  }

  // Reset the program creation data
  public reset(): void {
    this.programDataSource.next(EMPTY_PROGRAM);
  }

  createCompleteProgram(formData: FormData): Observable<any> {
    // 4. Set loading state to true and clear previous errors
    this._state.next({
      ...this._state.getValue(),
      isLoading: true,
      error: null,
    });

    const url = `${environment.api}program-setup/create-complete-program`;

    return this._httpClient.post(url, formData).pipe(
      tap((response) => {
        // 5. On success, update state with the response data and set loading to false
        this._state.next({
          isLoading: false,
          error: null,
          program: response,
        });
      }),
      catchError((error) => {
        // 6. On error, update state with the error message and set loading to false
        const errorMessage = error.error?.message || 'An unexpected error occurred.';
        this._state.next({
          isLoading: false,
          error: errorMessage,
          program: null,
        });
        return throwError(() => error); // Re-throw the error
      })
    );
  }

  /**
   * Resets the submission state to its initial value.
   */
  public resetState(): void {
    this._state.next({
      isLoading: false,
      error: null,
      program: null,
    });
  }
}
