import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, fromEvent, merge } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';

export interface ErrorInfo {
    type: 'backend' | 'network' | 'timeout' | 'offline';
    message: string;
    canRetry: boolean;
    isTemporary: boolean;
}

@Injectable({
    providedIn: 'root',
})
export class ErrorHandlingService {
    private networkStatus$ = new BehaviorSubject<boolean>(navigator.onLine);

    // Signal for online status (Angular 17+)
    isOnline = signal(navigator.onLine);

    constructor() {
        this.initNetworkStatusMonitoring();
    }

    /**
     * Processes an error and returns structured error information
     */
    processError(error: any): ErrorInfo {
        // Client-side errors (network, timeout, etc.)
        if (error.isClientError) {
            return this.handleClientError(error);
        }

        // Backend errors – use the backend's message
        return this.handleBackendError(error);
    }

    /**
     * Returns an observable of network status
     */
    getNetworkStatus() {
        return this.networkStatus$.asObservable();
    }

    /**
     * Handles client-side errors
     */
    private handleClientError(error: any): ErrorInfo {
        switch (error.clientErrorType) {
            case 'OFFLINE':
                return {
                    type: 'offline',
                    message:
                        'You are offline. Please check your internet connection.',
                    canRetry: true,
                    isTemporary: true,
                };

            case 'NETWORK_ERROR':
                return {
                    type: 'network',
                    message:
                        'Unable to reach the server. Please check your connection.',
                    canRetry: true,
                    isTemporary: true,
                };

            case 'TIMEOUT':
                return {
                    type: 'timeout',
                    message: 'The request timed out. Please try again.',
                    canRetry: true,
                    isTemporary: true,
                };

            default:
                return {
                    type: 'network',
                    message:
                        error.clientErrorMessage || 'A network issue occurred.',
                    canRetry: true,
                    isTemporary: true,
                };
        }
    }

    /**
     * Handles backend errors
     */
    private handleBackendError(error: any): ErrorInfo {
        let message = 'An error occurred';

        if (error.error && error.error.message) {
            // Case: error wrapped in HttpErrorResponse
            message = error.error.message;
        } else if (error.message) {
            // Case: direct error message
            message = error.message;
        } else if (typeof error === 'string') {
            // Case: error is a string
            message = error;
        } else if (error.error && typeof error.error === 'string') {
            // Case: error.error is a string
            try {
                const parsedError = JSON.parse(error.error);
                message = parsedError.message || message;
            } catch (e) {
                message = error.error;
            }
        }

        return {
            type: 'backend',
            message: message,
            canRetry: false,
            isTemporary: false,
        };
    }

    /**
     * Initializes online/offline network status monitoring
     */
    private initNetworkStatusMonitoring(): void {
        const online$ = fromEvent(window, 'online').pipe(map(() => true));
        const offline$ = fromEvent(window, 'offline').pipe(map(() => false));

        merge(online$, offline$)
            .pipe(distinctUntilChanged())
            .subscribe((status) => {
                this.networkStatus$.next(status);
                this.isOnline.set(status);
            });
    }
}
