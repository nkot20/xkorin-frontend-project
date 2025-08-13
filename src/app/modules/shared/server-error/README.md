# Server Error Component

A modern, accessible, and user-friendly component for displaying server error states (502 Bad Gateway, 503 Service Unavailable, etc.) with proper integration to the centralized error handling service.

## Features

✅ **Modern Design**: Clean, professional UI following current UX patterns  
✅ **Accessibility**: Full keyboard navigation and screen reader support  
✅ **Responsive**: Works perfectly on all device sizes  
✅ **Centralized Integration**: Uses existing `ErrorHandlingService`  
✅ **Customizable**: Flexible configuration options  
✅ **TypeScript**: Full type safety and IntelliSense support  
✅ **Standalone**: No additional dependencies  
✅ **Illustration**: Custom SVG illustration included

## Quick Start

### 1. Import the Component

```typescript
import { ServerErrorComponent } from './shared/server-error';

@Component({
  imports: [ServerErrorComponent],
  // ...
})
```

### 2. Basic Usage

```html
<app-server-error *ngIf="errorInfo" [errorInfo]="errorInfo" (primaryActionClick)="retry()" (secondaryActionClick)="goBack()"> </app-server-error>
```

### 3. Handle Errors in Your Service

```typescript
export class MyService {
    constructor(private errorHandlingService: ErrorHandlingService) {}

    private handleHttpError(error: HttpErrorResponse): void {
        const errorInfo = this.errorHandlingService.processError(error);
        // Pass errorInfo to your component
    }
}
```

## Component API

### Inputs

| Property           | Type                 | Default                                        | Description                     |
| ------------------ | -------------------- | ---------------------------------------------- | ------------------------------- |
| `errorInfo`        | `ErrorInfo?`         | -                                              | Error from ErrorHandlingService |
| `title`            | `string?`            | -                                              | Custom title override           |
| `description`      | `string?`            | -                                              | Custom description override     |
| `illustration`     | `string`             | `assets/images/illustrations/server-error.svg` | Illustration path               |
| `illustrationAlt`  | `string`             | `Server error illustration`                    | Alt text                        |
| `primaryAction`    | `ServerErrorAction?` | Auto-generated                                 | Primary button config           |
| `secondaryAction`  | `ServerErrorAction?` | Auto-generated                                 | Secondary button config         |
| `showIllustration` | `boolean`            | `true`                                         | Show/hide illustration          |
| `containerClass`   | `string`             | `''`                                           | Additional CSS classes          |

### Outputs

| Event                  | Type                 | Description              |
| ---------------------- | -------------------- | ------------------------ |
| `primaryActionClick`   | `EventEmitter<void>` | Primary action clicked   |
| `secondaryActionClick` | `EventEmitter<void>` | Secondary action clicked |

### Types

```typescript
interface ServerErrorAction {
    text: string;
    icon?: string;
    cssClass?: string;
    enabled?: boolean;
}
```

## Error Types Handled

The component automatically handles different error types from `ErrorHandlingService`:

-   **Backend Errors** (502, 503, 504): Server-side issues
-   **Network Errors**: Connection problems
-   **Timeout Errors**: Request timeouts
-   **Offline Errors**: No internet connection

## Use Cases

### 1. HTTP Interceptor Integration

```typescript
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status >= 500) {
                // Navigate to error page or show error component
                const errorInfo = errorService.processError(error);
                // Handle error display...
            }
            return throwError(() => error);
        })
    );
};
```

### 2. Global Error Handler

```typescript
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
    handleError(error: any): void {
        if (error instanceof HttpErrorResponse) {
            const errorInfo = this.errorService.processError(error);
            // Show server error component...
        }
    }
}
```

### 3. Component-Level Error Handling

```typescript
@Component({
    template: `
        <div *ngIf="!errorInfo">
            <!-- Normal content -->
        </div>

        <app-server-error *ngIf="errorInfo" [errorInfo]="errorInfo" (primaryActionClick)="retry()"> </app-server-error>
    `,
})
export class MyComponent {
    errorInfo?: ErrorInfo;

    loadData(): void {
        this.http.get("/api/data").subscribe({
            next: (data) => {
                /* handle success */
            },
            error: (error) => {
                this.errorInfo = this.errorService.processError(error);
            },
        });
    }
}
```

## Customization

### Custom Actions

```typescript
primaryAction: ServerErrorAction = {
    text: "Reload Application",
    icon: "refresh",
    cssClass: "bg-green-600 hover:bg-green-700",
};

secondaryAction: ServerErrorAction = {
    text: "Contact Support",
    icon: "support_agent",
    cssClass: "bg-blue-600 hover:bg-blue-700",
};
```

### Custom Styling

```html
<app-server-error containerClass="my-custom-error-styles" [primaryAction]="customAction"> </app-server-error>
```

```scss
::ng-deep .my-custom-error-styles {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

### Custom Illustration

```html
<app-server-error illustration="assets/images/my-custom-error.svg" illustrationAlt="Custom error illustration"> </app-server-error>
```

## Accessibility Features

-   **Keyboard Navigation**: Full keyboard support
-   **Screen Readers**: Proper ARIA labels and semantics
-   **High Contrast**: Supports high contrast mode
-   **Focus Management**: Clear focus indicators
-   **Responsive Text**: Scales appropriately with user font preferences

## Browser Support

-   ✅ Chrome 90+
-   ✅ Firefox 88+
-   ✅ Safari 14+
-   ✅ Edge 90+

## Best Practices

1. **Always use with ErrorHandlingService** for consistency
2. **Provide meaningful action buttons** that help users recover
3. **Test error scenarios** regularly in development
4. **Monitor error rates** in production
5. **Customize illustrations** to match your brand
6. **Consider offline scenarios** for better UX

## Related Components

-   `EmptyStateComponent`: For empty data states
-   `LoadingComponent`: For loading states
-   `ErrorHandlingService`: Centralized error processing

## Troubleshooting

### Common Issues

**Q: Component not displaying?**  
A: Ensure `ErrorInfo` is properly set and component is imported.

**Q: Illustration not loading?**  
A: Check the SVG file path and ensure assets are properly configured.

**Q: Styling issues?**  
A: Verify Tailwind CSS is configured and Material icons are available.

**Q: Actions not working?**  
A: Check event handlers are properly bound and implemented.

## Contributing

When making changes to this component:

1. Update tests for new functionality
2. Update documentation for API changes
3. Test accessibility with screen readers
4. Verify responsive behavior on all screen sizes
5. Test with different error scenarios

## License

This component is part of the Xkorin frontend application and follows the project's licensing terms.
