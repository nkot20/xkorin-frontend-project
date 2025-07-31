# ServerErrorComponent - Practical Usage Examples

## 1. Integration in Project List

### TypeScript Changes (project-list.component.ts)

```typescript
import { ServerErrorComponent } from "app/modules/shared/server-error";

@Component({
    imports: [
        // ... existing imports
        ServerErrorComponent,
    ],
})
export class ProjectListComponent {
    // ... existing properties
    hasServerError: boolean = false;
    serverError: any = null;

    /**
     * Check if error is server unavailable (CORS, 502, etc.)
     */
    private isServerUnavailable(error: any): boolean {
        // CORS errors
        if (error?.message?.includes("CORS") || error?.message?.includes("Access-Control-Allow-Origin") || error.status === 0) {
            return true;
        }

        // Server errors (502, 503, 504)
        if (error.status === 502 || error.status === 503 || error.status === 504) {
            return true;
        }

        // Network errors
        if (error?.message?.includes("ERR_FAILED") || error?.message?.includes("net::ERR_")) {
            return true;
        }

        return false;
    }

    /**
     * Modified loadProjects method
     */
    loadProjects(): void {
        this.loading = true;
        this.hasServerError = false; // Reset server error state
        this.applyFilter = false;

        this.projetService.getUserProjects(this.currentUsagerId);

        const projectSub = this.projetService.projects$.subscribe(
            (projects) => {
                // Success - reset error states
                this.hasServerError = false;
                this.serverError = null;
                this.error = null;

                this.projects = projects.map((project) => ({
                    ...project,
                    date: this.formatDate(project.date),
                }));
                this.applyFilters();
                this.lastLoadTime = Date.now();
                this.dataVersion = this.projetService.getCurrentDataVersion();
            },
            (error) => {
                // Check if it's a server unavailable error
                if (this.isServerUnavailable(error)) {
                    this.hasServerError = true;
                    this.serverError = error;
                    this.error = null; // Don't show regular error
                } else {
                    // Handle other errors normally
                    this.hasServerError = false;
                    this.error = this._errorHandlingService.processError(error).message;
                }

                this.isEmpty = this.projects.length === 0;
                this.loading = false;
            }
        );

        // ... rest of existing subscription code
    }

    /**
     * Handle server error retry
     */
    retryAfterServerError(): void {
        this.loadProjects();
    }

    /**
     * Handle contact support
     */
    handleContactSupport(): void {
        // Open support modal or email
        window.open("mailto:support@xkorin.com?subject=Server Error - Project List", "_blank");
    }
}
```

### Template Changes (project-list.component.html)

```html
<div class="">
    <!-- Filters Row - Hide when server error -->
    <div class="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 p-4 lg:p-8" *ngIf="!loading && !hasServerError && projects.length > 0">
        <!-- Your existing search and filters -->
    </div>

    <!-- Loading State -->
    <div *ngIf="loading" class="p-4 lg:p-8">
        <!-- Your existing skeleton loader -->
    </div>

    <!-- Server Error State - Same level as loading and error -->
    <div *ngIf="hasServerError && !loading">
        <app-server-error [error]="serverError" (retryClick)="retryAfterServerError()" (contactSupportClick)="handleContactSupport()"> </app-server-error>
    </div>

    <!-- Regular Error State -->
    <div *ngIf="error && !hasServerError" class="p-4 m-4 lg:mx-8 bg-red-50 border border-red-200 text-red-700 rounded-2xl flex items-center shadow-lg">
        <mat-icon class="mr-3 text-red-500">error</mat-icon>
        <span>{{ error }}</span>
    </div>

    <!-- Empty State -->
    <app-empty-state *ngIf="!loading && isEmpty && !applyFilter && !hasServerError" [title]="emptyStateConfig.title" [description]="emptyStateConfig.description" [illustration]="emptyStateConfig.illustration" [illustrationAlt]="emptyStateConfig.illustrationAlt" [button]="emptyStateConfig.button" (buttonClick)="onEmptyStateButtonClick()"> </app-empty-state>

    <!-- Normal Content - Only show when no server error -->
    <ng-container *ngIf="!loading && !isEmpty && !hasServerError">
        <!-- Results Info Bar -->
        <div class="px-4 lg:px-8 pb-4">
            <!-- Your existing results info -->
        </div>

        <!-- Desktop Table View -->
        <div class="hidden lg:block bg-white rounded-2xl shadow-lg mx-8 mb-8 overflow-hidden">
            <!-- Your existing table -->
        </div>

        <!-- Mobile Card View -->
        <div class="lg:hidden px-4 mb-8 space-y-4">
            <!-- Your existing mobile cards -->
        </div>

        <!-- Pagination Component -->
        <div class="flex flex-col sm:flex-row justify-between items-center gap-4 px-4 lg:px-8 py-6">
            <!-- Your existing pagination -->
        </div>
    </ng-container>
</div>
```

## 2. Integration in Application List

### TypeScript Changes (application-list.component.ts)

```typescript
import { ServerErrorComponent } from "app/modules/shared/server-error";

@Component({
    imports: [
        // ... existing imports
        ServerErrorComponent,
    ],
})
export class ApplicationListComponent {
    // Add server error properties
    hasServerError: boolean = false;
    serverError: any = null;

    /**
     * Modified loadCandidatures method
     */
    loadCandidatures(): void {
        // Reset server error state
        this.hasServerError = false;
        this.serverError = null;

        this.programSmeService.getUserCandidatures(this.currentUsagerId);
    }

    /**
     * Enhanced ngOnInit to handle server errors
     */
    ngOnInit(): void {
        // ... existing code

        // Enhanced error handling
        this.error$ = this.programSmeService.candidatureState$.pipe(
            map((state) => {
                // Check if error is server unavailable
                if (state.error && this.isServerUnavailable(state.error)) {
                    this.hasServerError = true;
                    this.serverError = state.error;
                    return null; // Don't show regular error
                } else {
                    this.hasServerError = false;
                    this.serverError = null;
                    return state.error;
                }
            })
        );

        // ... rest of existing code
    }

    private isServerUnavailable(error: any): boolean {
        if (typeof error === "string") {
            return error.includes("CORS") || error.includes("ERR_FAILED") || error.includes("502") || error.includes("503");
        }

        return error?.status === 502 || error?.status === 503 || error?.status === 504 || error?.status === 0;
    }

    retryLoadCandidatures(): void {
        this.loadCandidatures();
    }

    handleContactSupport(): void {
        window.open("mailto:support@xkorin.com?subject=Server Error - Application List", "_blank");
    }
}
```

### Template Changes (application-list.component.html)

```html
<div class="">
    <!-- Filters Row - Hide when server error -->
    <div class="flex flex-col md:flex-row flex-wrap gap-4 mb-8" *ngIf="!(loading$ | async) && !hasServerError && (candidatures$ | async)?.length > 0">
        <!-- Your existing filters -->
    </div>

    <!-- Loading State -->
    <ng-container *ngIf="loading$ | async">
        <!-- Your existing skeleton loader -->
    </ng-container>

    <!-- Server Error State -->
    <div *ngIf="hasServerError && !(loading$ | async)">
        <app-server-error [error]="serverError" (retryClick)="retryLoadCandidatures()" (contactSupportClick)="handleContactSupport()"> </app-server-error>
    </div>

    <!-- Regular Error State -->
    <div *ngIf="(error$ | async) && !hasServerError" class="bg-red-50 p-4 rounded-lg mb-4 text-red-700">{{ error$ | async }}</div>

    <!-- Empty State - No candidatures at all -->
    <div *ngIf="!(loading$ | async) && !(error$ | async) && !hasServerError && (candidatures$ | async)?.length === 0">
        <app-empty-state [title]="emptyStateConfig.title" [description]="emptyStateConfig.description" [illustration]="emptyStateConfig.illustration" [illustrationAlt]="emptyStateConfig.illustrationAlt" [button]="emptyStateConfig.button" (buttonClick)="onEmptyStateButtonClick()"> </app-empty-state>
    </div>

    <!-- Normal Content -->
    <ng-container *ngIf="!(loading$ | async) && !(error$ | async) && !hasServerError && (candidatures$ | async)?.length > 0">
        <!-- Your existing candidature list -->
    </ng-container>
</div>
```

## 3. Global App-Level Integration (Optional)

### app.component.ts

```typescript
import { ServerErrorComponent } from "app/modules/shared/server-error";

@Component({
    imports: [ServerErrorComponent],
})
export class AppComponent implements OnInit {
    showGlobalServerError: boolean = false;
    globalServerError: any = null;

    constructor(private errorHandlingService: ErrorHandlingService) {}

    ngOnInit(): void {
        // Listen for global server errors
        this.errorHandlingService.globalError$.subscribe((error) => {
            if (this.isGlobalServerError(error)) {
                this.showGlobalServerError = true;
                this.globalServerError = error;
            }
        });
    }

    private isGlobalServerError(error: any): boolean {
        // Define criteria for global server errors
        return (
            error?.status === 503 || // Maintenance
            (error?.status === 502 && error?.global === true)
        );
    }

    handleGlobalRetry(): void {
        this.showGlobalServerError = false;
        window.location.reload();
    }
}
```

### app.component.html

```html
<!-- Normal app content -->
<router-outlet *ngIf="!showGlobalServerError"></router-outlet>

<!-- Global server error overlay -->
<app-server-error
    *ngIf="showGlobalServerError"
    [error]="globalServerError"
    [config]="{
        title: 'Service Temporarily Unavailable',
        message: 'We are performing system maintenance. Please try again in a few minutes.',
        showContactSupport: false
    }"
    (retryClick)="handleGlobalRetry()"
>
</app-server-error>
```

## 4. HTTP Interceptor Integration (Advanced)

```typescript
import { Injectable } from "@angular/core";
import { HttpInterceptor, HttpRequest, HttpHandler, HttpErrorResponse } from "@angular/common/http";
import { catchError } from "rxjs/operators";
import { throwError, BehaviorSubject } from "rxjs";

@Injectable()
export class ServerErrorInterceptor implements HttpInterceptor {
    private serverErrorSubject = new BehaviorSubject<any>(null);
    serverError$ = this.serverErrorSubject.asObservable();

    intercept(req: HttpRequest<any>, next: HttpHandler) {
        return next.handle(req).pipe(
            catchError((error: HttpErrorResponse) => {
                // Check for server unavailable errors
                if (this.isServerUnavailable(error)) {
                    this.serverErrorSubject.next(error);
                }
                return throwError(error);
            })
        );
    }

    private isServerUnavailable(error: HttpErrorResponse): boolean {
        return error.status === 502 || error.status === 503 || error.status === 504 || error.status === 0;
    }

    clearServerError(): void {
        this.serverErrorSubject.next(null);
    }
}
```

## Key Points

1. **Consistent Error Detection**: Use the same `isServerUnavailable()` logic across all components
2. **State Management**: Always reset server error state on successful operations
3. **User Experience**: Hide filters and content when showing server error
4. **Retry Logic**: Implement proper retry mechanism that clears error state
5. **Support Contact**: Provide easy way for users to contact support
6. **Error Hierarchy**: Server errors take precedence over regular errors
