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
import { Program, ProgramDetails, ProgramState } from './program-sme.types';
import {
    ApplicationPayload,
    ApplicationState,
    Candidature,
    CandidatureDetail,
    CandidatureResponse,
} from '../program-application/program-application.types';
import { ErrorHandlingService } from '../error/error-handling.service';

@Injectable({
    providedIn: 'root',
})
export class ProgramSmeService {
    private apiUrl = environment.api;

    // **************program state******************************
    // initial state
    private initialProgramState: ProgramState = {
        // Opened program list
        programs: [],
        listLoading: false,

        // opened program details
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

    // BehaviorSubject to manage the state of program
    private programState = new BehaviorSubject<ProgramState>(
        this.initialProgramState
    );

    // public Observable for components
    public programState$ = this.programState.asObservable();

    // ***************** Application state **************************
    // State for application
    private initialCandidatureState: ApplicationState = {
        // program applied list
        candidatures: [],
        loading: false,
        error: null,

        // program applied detail
        candidatureDetail: null,
        detailLoading: false,
        detailError: null,
    };

    // BehaviorSubject to manage the state of application
    private candidatureState = new BehaviorSubject<ApplicationState>(
        this.initialCandidatureState
    );

    // public Observable for components
    public candidatureState$ = this.candidatureState.asObservable();

    constructor(
        private http: HttpClient,
        private errorHandlingService: ErrorHandlingService
    ) {}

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
                    const errorInfo =
                        this.errorHandlingService.processError(error);
                    this.updateState({
                        error: errorInfo.message,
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
                        error: this.errorHandlingService.processError(error)
                            .message,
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
                    const errorInfo =
                        this.errorHandlingService.processError(error);
                    this.updateState({
                        error: errorInfo.message,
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
                    // Process error using centralized error handling service
                    const errorInfo =
                        this.errorHandlingService.processError(error);
                    this.updateState({
                        applicationSubmitting: false,
                        applicationSuccess: false,
                        applicationError: errorInfo.message,
                        applicationResponse: null,
                    });
                    return of({
                        success: false,
                        error: errorInfo.message,
                    });
                }),
                finalize(() => {
                    // Ensure that the loading state is reset even on error
                    this.updateState({ applicationSubmitting: false });
                })
            );
    }

    /**
     * Fetch application list
     */
    getUserCandidatures(userId: string): void {
        // update state to show loading
        this.updateCandidatureState({
            loading: true,
            candidatures: [],
            error: null,
        });

        this.http
            .get<CandidatureResponse>(
                `${this.apiUrl}program/application/${userId}`
            )
            .pipe(
                tap((response) => {
                    this.updateCandidatureState({
                        candidatures: response.candidatures,
                        loading: false,
                        error: null,
                    });
                }),
                catchError((error) => {
                    // Handle 404 as a normal case (no candidatures)
                    if (error.status === 404) {
                        this.updateCandidatureState({
                            candidatures: [], // Empty array for 404
                            loading: false,
                            error: null, // No error for 404
                        });
                    } else {
                        // Use centralized error handling service for other errors
                        const processedError =
                            this.errorHandlingService.processError(error);
                        this.updateCandidatureState({
                            error: processedError.message,
                            loading: false,
                            candidatures: [],
                        });
                    }
                    return of(null);
                }),
                finalize(() => {
                    this.updateCandidatureState({ loading: false });
                })
            )
            .subscribe();
    }

    /**
     * Get application details
     * @param applicationId ID of the application to fetch details for
     */
    getCandidatureDetails(applicationId: string): void {
        // Update loading state
        this.updateCandidatureState({
            detailLoading: true,
            candidatureDetail: null,
            detailError: null,
        });

        this.http
            .get<any>(
                `${this.apiUrl}program/application/${applicationId}/detail`
            )
            .pipe(
                tap((response) => {
                    const candidatureDetail =
                        response.candidatureDetail || response;
                    this.updateCandidatureState({
                        candidatureDetail: candidatureDetail,
                        detailLoading: false,
                        detailError: null,
                    });
                }),
                catchError((error) => {
                    this.updateCandidatureState({
                        detailError:
                            this.errorHandlingService.processError(error)
                                .message,
                        detailLoading: false,
                    });
                    return of(null);
                }),
                finalize(() => {
                    this.updateCandidatureState({ detailLoading: false });
                })
            )
            .subscribe();
    }

    /**
     * update application state
     */
    private updateCandidatureState(newState: Partial<ApplicationState>): void {
        this.candidatureState.next({
            ...this.candidatureState.value,
            ...newState,
        });
    }

    /**
     * Reset application state to initial values
     */
    resetApplicationState(): void {
        this.updateState({
            applicationSubmitting: false,
            applicationSuccess: false,
            applicationError: null,
            applicationResponse: null,
        });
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
