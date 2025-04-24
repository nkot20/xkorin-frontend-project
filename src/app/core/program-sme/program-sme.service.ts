import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
    BehaviorSubject,
    Observable,
    catchError,
    finalize,
    of,
    tap,
} from 'rxjs';
import { environment } from 'environments/environment';
import {
    Application,
    ApplicationPayload,
    Program,
    ProgramDetails,
    ProgramState,
} from './program-sme.types';

@Injectable({
    providedIn: 'root',
})
export class ProgramSmeService {
    // Mock data for development
    private mockApplications: Application[] = [
        {
            id: 1,
            logo: 'assets/images/unep-logo.png',
            programName: 'PROGRAM OF FINANCING ACESS',
            programType: 'PFA',
            ministry: 'Ministry Of Economy And Finance',
            progression: 2,
            currentPhase:
                'Identification Of Beneficiary ( Step 1/3 : Application )',
            project: 'AGRICO',
            submittedDate: '22 April, 2025',
            supportAmount: '25, 000,000 XFA',
            status: 'Under Study',
        },
        {
            id: 2,
            logo: 'assets/images/unep-logo.png',
            programName: 'PROGRAM OF FINANCING ACESS',
            programType: 'PFA',
            ministry: 'Ministry Of Economy And Finance',
            progression: 2,
            currentPhase:
                'Identification Of Beneficiary ( Step 1/3 : Application )',
            project: 'AGRICO',
            submittedDate: '22 April, 2025',
            supportAmount: '25, 000,000 XFA',
            status: 'Under Study',
        },
    ];

    private apiUrl = environment.api;

    // initial state
    private initialState: ProgramState = {
        programs: [],
        listLoading: false,

        programDetails: null,
        detailsLoading: false,

        error: null,

        // eligibility criteria list
        eligibilityCriteria: null,
        criteriaLoading: false,

        // application
        applicationSubmitting: false,
        applicationSuccess: false,
        applicationError: null,
        applicationResponse: null,
    };

    // BehaviorSubject to manage the state
    private programState = new BehaviorSubject<ProgramState>(this.initialState);

    // public Observable for components
    public programState$ = this.programState.asObservable();

    constructor(private http: HttpClient) {}

    /**
     * Fetch opened programs
     */
    getOpenPrograms(): void {
        // update loading state
        this.updateState({ listLoading: true });

        this.http
            .get<Program[]>(`${this.apiUrl}program/open-programs`)
            .pipe(
                tap((programs) => {
                    this.updateState({
                        programs,
                        listLoading: false,
                        error: null,
                    });
                }),
                catchError((error) => {
                    this.updateState({
                        error: error || 'Failed to load programs',
                        listLoading: false,
                    });
                    return of([]);
                }),
                finalize(() => {
                    // Ensure that loading is complete even in case of error
                    this.updateState({ listLoading: false });
                })
            )
            .subscribe();
    }

    /**
     * Fetch details of a specific program
     */
    getProgramDetails(programId: string): void {
        // initialize state
        this.updateState({ programDetails: null, detailsLoading: true });

        this.http
            .get<ProgramDetails>(`${this.apiUrl}program/details/${programId}`)
            .pipe(
                tap((programDetails) => {
                    this.updateState({
                        programDetails,
                        detailsLoading: false,
                        error: null,
                    });
                }),
                catchError((error) => {
                    this.updateState({
                        error: error || 'Failed to load program details',
                        detailsLoading: false,
                    });
                    return of(null);
                }),
                finalize(() => {
                    this.updateState({ detailsLoading: false });
                })
            )
            .subscribe();
    }

    /**
     * Fetch the eligibility criteria of a program for a user
     */
    getEligibilityCriteria(programId: string, userId: string): void {
        this.updateState({ eligibilityCriteria: null, criteriaLoading: true });

        this.http
            .get<any>(
                `${this.apiUrl}program/${programId}/eligibility-criteria?userId=${userId}`
            )
            .pipe(
                tap((response) => {
                    this.updateState({
                        eligibilityCriteria: response.criteria,
                        criteriaLoading: false,
                        error: null,
                    });
                }),
                catchError((error) => {
                    this.updateState({
                        error: error || 'Failed to load criteria',
                        criteriaLoading: false,
                    });
                    return of(null);
                }),
                finalize(() => {
                    this.updateState({ criteriaLoading: false });
                })
            )
            .subscribe();
    }

    /**
     * Submit program application
     */
    submitApplication(
        programId: string,
        userId: string,
        payload: ApplicationPayload
    ): Observable<any> {
        // Update the status to indicate that the submission is in progress
        this.updateState({
            applicationSubmitting: true,
            applicationSuccess: false,
            applicationError: null,
            applicationResponse: null,
        });

        return this.http
            .post<any>(
                `${this.apiUrl}program/${programId}/candidater/${userId}`,
                payload
            )
            .pipe(
                tap((response) => {
                    // Update status on success
                    this.updateState({
                        applicationSubmitting: false,
                        applicationSuccess: true,
                        applicationResponse: response,
                        applicationError: null,
                    });
                }),
                catchError((error) => {
                    // Update status on error
                    const errorMessage =
                        error?.error?.message ||
                        error?.message ||
                        'Failed to submit application';
                    this.updateState({
                        applicationSubmitting: false,
                        applicationSuccess: false,
                        applicationError: errorMessage,
                        applicationResponse: null,
                    });
                    return of({
                        success: false,
                        error: errorMessage,
                    });
                }),
                finalize(() => {
                    // Ensure that the loading state is reset even on error
                    this.updateState({ applicationSubmitting: false });
                })
            );
    }

    /**
     * Get application
     */
    getApplications(): Observable<Application[]> {
        // When backend is ready, use this:
        // return this.http.get<Application[]>(this.apiUrl)
        //   .pipe(
        //     catchError(this.handleError<Application[]>('getApplications', []))
        //   );

        // For development, return mock data
        return of(this.mockApplications);
    }

    // Update state
    private updateState(newState: Partial<ProgramState>): void {
        this.programState.next({
            ...this.programState.value,
            ...newState,
        });
    }
}

export { Program };
