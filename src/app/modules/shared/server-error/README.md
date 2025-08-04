# ServerErrorComponent

A beautiful, responsive component for displaying server unavailability errors, specifically designed to handle CORS and 502 Bad Gateway errors. This component integrates with the existing centralized ErrorHandlingService.

## Features

✅ **Automatic Error Detection**: Detects CORS, 502, 503, 504 errors  
✅ **Centralized Error Handling**: Uses existing ErrorHandlingService  
✅ **Beautiful Design**: Modern gradient design with animations  
✅ **Fully Responsive**: Mobile-first design with Tailwind CSS  
✅ **Customizable**: Configurable messages, buttons, and illustrations  
✅ **No Console Logging**: Clean production-ready code

## Usage

### Basic Usage in Lists

```html
<!-- In your list component template -->
<div *ngIf="hasServerError && !loading" class="server-error-container">
    <app-server-error [error]="serverError" (retryClick)="retryLoadData()" (contactSupportClick)="openSupportModal()"> </app-server-error>
</div>

<!-- Normal list content (hidden when server error) -->
<ng-container *ngIf="!hasServerError && !loading">
    <!-- Your existing list content -->
</ng-container>
```

### TypeScript Integration

```typescript
import { ServerErrorComponent, ServerErrorConfig } from "app/modules/shared/server-error";

@Component({
    imports: [ServerErrorComponent],
})
export class YourListComponent {
    hasServerError: boolean = false;
    serverError: any = null;

    loadData(): void {
        this.loading = true;
        this.hasServerError = false;

        this.dataService.getData().subscribe({
            next: (data) => {
                this.hasServerError = false;
                // Handle success
            },
            error: (error) => {
                if (this.isServerUnavailable(error)) {
                    this.hasServerError = true;
                    this.serverError = error;
                } else {
                    // Handle other errors normally
                    this.regularError = this.errorHandlingService.processError(error);
                }
                this.loading = false;
            },
        });
    }

    private isServerUnavailable(error: any): boolean {
        return error.status === 502 || error.status === 503 || error.status === 504 || error.status === 0 || error.message?.includes("CORS") || error.message?.includes("ERR_FAILED");
    }

    retryLoadData(): void {
        this.loadData();
    }

    openSupportModal(): void {
        // Handle support contact
    }
}
```

### Custom Configuration

```html
<app-server-error [error]="serverError" [config]="customConfig" (retryClick)="retryLoadData()"> </app-server-error>
```

```typescript
customConfig: ServerErrorConfig = {
    title: "Custom Server Error Title",
    message: "Custom error message for your specific use case",
    illustration: "assets/custom-server-error.svg",
    showRetryButton: true,
    showContactSupport: false,
};
```

## Error Types Handled

### 1. CORS Errors

-   **Detected when**: `error.message.includes('CORS')` or `error.status === 0`
-   **Title**: "Connection Issue Detected"
-   **Message**: "We're having trouble connecting to our servers..."
-   **Resolution**: "Usually resolved within 5-10 minutes"

### 2. Server Down (502/503/504)

-   **Detected when**: `error.status === 502/503/504` or `error.message.includes('ERR_FAILED')`
-   **Title**: "Server Temporarily Unavailable"
-   **Message**: "Our servers are currently experiencing issues..."
-   **Resolution**: "Usually resolved within 15-30 minutes"

## Component API

### Inputs

| Property | Type              | Default | Description                    |
| -------- | ----------------- | ------- | ------------------------------ |
| `error`  | any               | null    | Error object from HTTP request |
| `config` | ServerErrorConfig | {}      | Custom configuration object    |

### Outputs

| Event                 | Type               | Description                             |
| --------------------- | ------------------ | --------------------------------------- |
| `retryClick`          | EventEmitter<void> | Emitted when retry button is clicked    |
| `contactSupportClick` | EventEmitter<void> | Emitted when contact support is clicked |

### Configuration Interface

```typescript
interface ServerErrorConfig {
    title?: string;
    message?: string;
    illustration?: string;
    showRetryButton?: boolean;
    showContactSupport?: boolean;
}
```

## Design Features

-   **Gradient Header**: Beautiful red-to-orange gradient with pattern overlay
-   **Status Badge**: Shows error code when available
-   **Animated Elements**: Subtle animations for better UX
-   **Status Information**: Real-time status and estimated resolution
-   **Responsive Layout**: Mobile-first design with breakpoints
-   **Accessibility**: Proper ARIA labels and keyboard navigation

## Integration Examples

### Project List

```html
<!-- In project-list.component.html -->
<div *ngIf="hasServerError" class="min-h-96">
    <app-server-error [error]="serverError" (retryClick)="loadProjects()"> </app-server-error>
</div>
```

### Application List

```html
<!-- In application-list.component.html -->
<div *ngIf="hasServerError" class="min-h-96">
    <app-server-error [error]="serverError" (retryClick)="loadCandidatures()"> </app-server-error>
</div>
```

## Best Practices

1. **Replace Entire List Content**: Show server error instead of list content
2. **Hide Filters**: Don't show search/filter UI during server errors
3. **Auto-Retry Logic**: Consider implementing automatic retry with exponential backoff
4. **Error Persistence**: Clear server error state on successful retry
5. **User Communication**: Always show estimated resolution time

## Troubleshooting

**Q: Component not displaying properly?**  
A: Ensure Tailwind CSS is properly configured and imported

**Q: Error not being detected correctly?**  
A: Check the error object structure and update detection logic if needed

**Q: Custom illustration not showing?**  
A: Verify the image path and add fallback handling with `onerror` attribute
