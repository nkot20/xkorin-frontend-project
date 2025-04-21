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
    ApplicationPayload,
    Program,
    ProgramDetails,
    ProgramState,
} from './program-sme.types';

@Injectable({
    providedIn: 'root',
})
export class ProgramSmeService {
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
    /**
     * Submit program application
     */
    submitApplication(
        programId: string,
        userId: string,
        payload: ApplicationPayload
    ): Observable<any> {
        // Mettre à jour l'état pour indiquer que la soumission est en cours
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
                    // Mettre à jour l'état en cas de succès
                    this.updateState({
                        applicationSubmitting: false,
                        applicationSuccess: true,
                        applicationResponse: response,
                        applicationError: null,
                    });
                }),
                catchError((error) => {
                    // Mettre à jour l'état en cas d'erreur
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
                    // S'assurer que l'état de chargement est réinitialisé même en cas d'erreur
                    this.updateState({ applicationSubmitting: false });
                })
            );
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
