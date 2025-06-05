import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap, finalize } from 'rxjs/operators';
import { PriceRange, CreateNeedRequest, NeedsState } from './needs.types';
import { environment } from 'environments/environment';

@Injectable({
    providedIn: 'root',
})
export class NeedsService {
    private apiUrl = environment.api;

    // State management with BehaviorSubject
    private stateSubject = new BehaviorSubject<NeedsState>({
        loading: false,
        error: null,
        success: false,
        priceRanges: [],
        priceRangesLoading: false,
        priceRangesError: null,
    });

    public state$ = this.stateSubject.asObservable();

    constructor(private http: HttpClient) {}

    /**
     * Get current state snapshot
     */
    get currentState(): NeedsState {
        return this.stateSubject.value;
    }

    /**
     * Update state
     */
    private updateState(partialState: Partial<NeedsState>): void {
        const currentState = this.currentState;
        this.stateSubject.next({ ...currentState, ...partialState });
    }

    /**
     * Fetch price ranges from API
     */
    getPriceRanges(): Observable<PriceRange[]> {
        this.updateState({
            priceRangesLoading: true,
            priceRangesError: null,
        });

        return this.http.get<PriceRange[]>(`${this.apiUrl}/need-range`).pipe(
            tap((priceRanges) => {
                this.updateState({
                    priceRanges,
                    priceRangesLoading: false,
                    priceRangesError: null,
                });
            }),
            catchError((error) => {
                const errorMessage =
                    error?.error?.message || 'Failed to load price ranges';
                this.updateState({
                    priceRangesLoading: false,
                    priceRangesError: errorMessage,
                });
                return throwError(() => error);
            })
        );
    }

    /**
     * Create a new need
     */
    createNeed(needData: CreateNeedRequest): Observable<any> {
        this.updateState({
            loading: true,
            error: null,
            success: false,
        });

        return this.http.post(`${this.apiUrl}resources`, needData).pipe(
            tap(() => {
                this.updateState({
                    loading: false,
                    success: true,
                    error: null,
                });
            }),
            catchError((error) => {
                const errorMessage =
                    error?.error?.message || 'Failed to create need';
                this.updateState({
                    loading: false,
                    error: errorMessage,
                    success: false,
                });
                return throwError(() => error);
            })
        );
    }

    /**
     * Reset state
     */
    resetState(): void {
        this.updateState({
            loading: false,
            error: null,
            success: false,
        });
    }

    /**
     * Reset all state including price ranges
     */
    resetAllState(): void {
        this.stateSubject.next({
            loading: false,
            error: null,
            success: false,
            priceRanges: [],
            priceRangesLoading: false,
            priceRangesError: null,
        });
    }

    /**
     * Get formatted price range for display (defaults to USD)
     */
    getFormattedPriceRange(
        priceRange: PriceRange,
        currency: 'USD' | 'FCFA' = 'USD'
    ): string {
        return priceRange[currency]?.formatted || '';
    }

    /**
     * Find price range by ID
     */
    getPriceRangeById(id: string): PriceRange | undefined {
        return this.currentState.priceRanges.find((range) => range._id === id);
    }
}
