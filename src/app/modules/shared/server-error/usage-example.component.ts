import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ServerErrorComponent } from './server-error.component';
import {
    ErrorHandlingService,
    ErrorInfo,
} from '../../../core/error/error-handling.service';

/**
 * Example component showing how to use ServerErrorComponent
 * with the centralized error handling service
 */
@Component({
    selector: 'app-server-error-usage-example',
    standalone: true,
    imports: [CommonModule, ServerErrorComponent],
    template: `
        <div class="p-6">
            <!-- Normal Content -->
            <div *ngIf="!showError" class="text-center">
                <h2 class="text-2xl font-bold mb-4">Application Content</h2>
                <p class="mb-4">This is your normal application content.</p>
                <button
                    class="bg-blue-600 text-white px-4 py-2 rounded"
                    (click)="simulateServerError()"
                >
                    Simulate 502 Error
                </button>
                <button
                    class="bg-green-600 text-white px-4 py-2 rounded ml-2"
                    (click)="simulateNetworkError()"
                >
                    Simulate Network Error
                </button>
            </div>

            <!-- Server Error Component -->
            <app-server-error
                *ngIf="showError && errorInfo"
                [errorInfo]="errorInfo"
                (primaryActionClick)="handleRetry()"
                (secondaryActionClick)="handleGoBack()"
            >
            </app-server-error>
        </div>
    `,
})
export class ServerErrorUsageExampleComponent implements OnInit, OnDestroy {
    showError = false;
    errorInfo?: ErrorInfo;
    private destroy$ = new Subject<void>();

    constructor(
        private http: HttpClient,
        private router: Router,
        private errorHandlingService: ErrorHandlingService
    ) {}

    ngOnInit(): void {
        // Monitor network status
        this.errorHandlingService
            .getNetworkStatus()
            .pipe(takeUntil(this.destroy$))
            .subscribe((isOnline) => {
                if (!isOnline) {
                    this.handleOfflineError();
                }
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    /**
     * Simulate a 502 Bad Gateway error
     */
    simulateServerError(): void {
        // Simulate the error that user mentioned
        const mockError = {
            status: 502,
            statusText: 'Bad Gateway',
            error: 'Cannot reach the server',
            message:
                'Http failure response for http://185.98.139.202/xkorin/backend/api/v2/front-office/program/open-programs: 502 Bad Gateway',
            url: 'http://185.98.139.202/xkorin/backend/api/v2/front-office/program/open-programs',
        };

        this.handleError(mockError);
    }

    /**
     * Simulate a network connection error
     */
    simulateNetworkError(): void {
        const mockError = {
            status: 0,
            statusText: 'Unknown Error',
            error: new ProgressEvent('error'),
            message: 'Http failure response: 0 Unknown Error',
            isClientError: true,
            clientErrorType: 'NETWORK_ERROR',
        };

        this.handleError(mockError);
    }

    /**
     * Handle offline state
     */
    private handleOfflineError(): void {
        const mockError = {
            status: 0,
            statusText: 'Offline',
            error: 'No internet connection',
            message: 'You are currently offline',
            isClientError: true,
            clientErrorType: 'OFFLINE',
        };

        this.handleError(mockError);
    }

    /**
     * Process error through centralized error service
     */
    private handleError(error: any): void {
        this.errorInfo = this.errorHandlingService.processError(error);
        this.showError = true;
    }

    /**
     * Handle retry action
     */
    handleRetry(): void {
        this.showError = false;
        this.errorInfo = undefined;

        // In a real application, you would retry the failed request here
        // For example:
        // this.loadData();

        // For demo purposes, just show success message
        setTimeout(() => {
            alert('Retry successful! (This is a demo)');
        }, 500);
    }

    /**
     * Handle go back action
     */
    handleGoBack(): void {
        this.showError = false;
        this.errorInfo = undefined;

        // In a real application, you might navigate to a safe page
        // this.router.navigate(['/dashboard']);

        // For demo purposes, just reset the view
        setTimeout(() => {
            alert('Navigated back to safety! (This is a demo)');
        }, 500);
    }
}

/**
 * Example of how to integrate with HTTP interceptor
 * Add this to your app.config.ts or main module providers
 */
/*
export const serverErrorInterceptor: HttpInterceptorFn = (req, next) => {
    const errorService = inject(ErrorHandlingService);
    const router = inject(Router);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            // Handle server errors (5xx) and connection errors
            if (error.status >= 500 || error.status === 0) {
                const errorInfo = errorService.processError(error);
                
                // You can either:
                // 1. Navigate to a dedicated error page
                router.navigate(['/error'], { state: { errorInfo } });
                
                // 2. Or emit to a global error state service
                // errorStateService.setError(errorInfo);
                
                // 3. Or let individual components handle it
                return throwError(() => error);
            }
            
            return throwError(() => error);
        })
    );
};
*/
