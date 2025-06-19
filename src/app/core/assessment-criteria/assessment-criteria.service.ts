import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { AssessmentCriteria } from './assessment-criteria.types';
import { environment } from 'environments/environment';
import { Option } from '../option/option.types';

export interface AssessmentCriteriaResponse {
    success: boolean;
    message: string;
    data: {
        criteria: AssessmentCriteria[];
    };
}

export interface CreateCriteriaRequest {
    optionId: string;
    description: string;
}

export interface UpdateCriteriaRequest {
    optionId: string;
    description: string;
}

export interface CreateCriteriaResponse {
    success: boolean;
    message: string;
    data?: {
        criteria: AssessmentCriteria;
    };
}

export interface UpdateCriteriaResponse {
    success: boolean;
    message: string;
    data?: {
        criteria: AssessmentCriteria;
    };
}

@Injectable({
    providedIn: 'root',
})
export class AssessmentCriteriaService {
    // State management with BehaviorSubject
    private criteriaSubject = new BehaviorSubject<AssessmentCriteria[]>([]);
    private loadingSubject = new BehaviorSubject<boolean>(false);
    private errorSubject = new BehaviorSubject<string | null>(null);
    private creatingSubject = new BehaviorSubject<boolean>(false);
    private updatingSubject = new BehaviorSubject<boolean>(false);
    private editingCriteriaIdSubject = new BehaviorSubject<string | null>(null);

    // Public observables
    public criteria$ = this.criteriaSubject.asObservable();
    public loading$ = this.loadingSubject.asObservable();
    public error$ = this.errorSubject.asObservable();
    public creating$ = this.creatingSubject.asObservable();
    public updating$ = this.updatingSubject.asObservable();
    public editingCriteriaId$ = this.editingCriteriaIdSubject.asObservable();

    constructor(private http: HttpClient) {}

    /**
     * Load assessment criteria for a specific program
     * @param programId - The ID of the program
     */
    loadCriteria(programId: string): void {
        this.loadingSubject.next(true);
        this.errorSubject.next(null);

        this.http
            .get<AssessmentCriteriaResponse>(
                `${environment.api}jury/programs/${programId}/criteria-assessment`
            )
            .subscribe({
                next: (response) => {
                    if (response.success) {
                        this.criteriaSubject.next(response.data.criteria);
                    } else {
                        this.errorSubject.next(response.message);
                    }
                    this.loadingSubject.next(false);
                },
                error: (error) => {
                    this.errorSubject.next(
                        'Failed to load assessment criteria'
                    );
                    this.loadingSubject.next(false);
                },
            });
    }

    /**
     * Create a new assessment criteria
     * @param programId - The ID of the program
     * @param criteriaData - The criteria data to create
     */
    createCriteria(
        programId: string,
        criteriaData: CreateCriteriaRequest
    ): Observable<CreateCriteriaResponse> {
        this.creatingSubject.next(true);
        this.errorSubject.next(null);

        return new Observable((observer) => {
            this.http
                .post<CreateCriteriaResponse>(
                    `${environment.api}jury/programs/${programId}/criteria-assessment`,
                    criteriaData
                )
                .subscribe({
                    next: (response) => {
                        this.creatingSubject.next(false);
                        if (response.success && response.data) {
                            // Add the new criteria to the current list
                            const currentCriteria = this.criteriaSubject.value;
                            this.criteriaSubject.next([
                                ...currentCriteria,
                                response.data.criteria,
                            ]);
                        }
                        observer.next(response);
                        observer.complete();
                    },
                    error: (error) => {
                        this.creatingSubject.next(false);
                        this.errorSubject.next(
                            'Failed to create assessment criteria'
                        );
                        observer.error(error);
                    },
                });
        });
    }

    /**
     * Update an existing assessment criteria
     * @param criteriaId - The ID of the criteria to update
     * @param criteriaData - The updated criteria data
     */
    updateCriteria(
        criteriaId: string,
        criteriaData: UpdateCriteriaRequest
    ): Observable<UpdateCriteriaResponse> {
        this.updatingSubject.next(true);
        this.errorSubject.next(null);

        return new Observable((observer) => {
            this.http
                .put<UpdateCriteriaResponse>(
                    `${environment.api}jury/criteria-assessment/${criteriaId}`,
                    criteriaData
                )
                .subscribe({
                    next: (response) => {
                        this.updatingSubject.next(false);
                        if (response.success && response.data) {
                            // Update the criteria in the current list
                            const currentCriteria = this.criteriaSubject.value;
                            const updatedCriteria = currentCriteria.map(
                                (criteria) =>
                                    criteria._id === criteriaId
                                        ? response.data!.criteria
                                        : criteria
                            );
                            this.criteriaSubject.next(updatedCriteria);
                        }
                        observer.next(response);
                        observer.complete();
                    },
                    error: (error) => {
                        this.updatingSubject.next(false);
                        this.errorSubject.next(
                            'Failed to update assessment criteria'
                        );
                        observer.error(error);
                    },
                });
        });
    }

    /**
     * Delete specific criteria
     * @param programId - The ID of the program
     * @param criteriaToDelete - Array of criteria to delete, each with optionId and description
     */
    deleteCriteria(
        programId: string,
        criteriaToDelete: { optionId: string; description: string }[]
    ): Observable<any> {
        return this.http.post(
            `${environment.api}jury/programs/${programId}/criteria-assessment/bulk`,
            criteriaToDelete
        );
    }

    /**
     * Validate all criteria for a program
     * @param programId - The ID of the program
     */
    validateAllCriteria(programId: string): Observable<any> {
        return this.http.post(
            `${environment.api}jury/programs/${programId}/criteria-assessment/validate`,
            {}
        );
    }

    /**
     * Set the currently editing criteria ID
     * @param criteriaId - The ID of the criteria being edited, or null to clear
     */
    setEditingCriteriaId(criteriaId: string | null): void {
        this.editingCriteriaIdSubject.next(criteriaId);
    }

    /**
     * Get current criteria value
     */
    getCurrentCriteria(): AssessmentCriteria[] {
        return this.criteriaSubject.value;
    }

    /**
     * Get current creating state
     */
    getCurrentCreatingState(): boolean {
        return this.creatingSubject.value;
    }

    /**
     * Get current updating state
     */
    getCurrentUpdatingState(): boolean {
        return this.updatingSubject.value;
    }

    /**
     * Get current editing criteria ID
     */
    getCurrentEditingCriteriaId(): string | null {
        return this.editingCriteriaIdSubject.value;
    }

    /**
     * Clear all state
     */
    clearState(): void {
        this.criteriaSubject.next([]);
        this.loadingSubject.next(false);
        this.errorSubject.next(null);
        this.creatingSubject.next(false);
        this.updatingSubject.next(false);
        this.editingCriteriaIdSubject.next(null);
    }
}
