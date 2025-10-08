# Server Error Component Examples

This document provides examples of how to use the `ServerErrorComponent` in different scenarios.

## Basic Usage

### Using with ErrorHandlingService (Recommended)

```typescript
import { Component } from "@angular/core";
import { ServerErrorComponent } from "../shared/server-error";
import { ErrorHandlingService, ErrorInfo } from "../../core/error/error-handling.service";

@Component({
    selector: "app-my-page",
    template: ` <app-server-error *ngIf="errorInfo" [errorInfo]="errorInfo" (primaryActionClick)="retryRequest()" (secondaryActionClick)="goBack()"> </app-server-error> `,
})
export class MyPageComponent {
    errorInfo?: ErrorInfo;

    constructor(private errorHandlingService: ErrorHandlingService) {}

    private handleError(error: any): void {
        this.errorInfo = this.errorHandlingService.processError(error);
    }

    retryRequest(): void {
        // Retry the failed request
        this.errorInfo = undefined;
        // ... retry logic
    }

    goBack(): void {
        // Navigate back or to a safe page
        // ... navigation logic
    }
}
```

### Custom Usage (Without ErrorInfo)

```typescript
import { Component } from "@angular/core";
import { ServerErrorComponent, ServerErrorAction } from "../shared/server-error";

@Component({
    selector: "app-custom-error",
    template: ` <app-server-error title="Custom Server Error" description="Something went wrong with our custom service." [primaryAction]="primaryAction" [secondaryAction]="secondaryAction" (primaryActionClick)="handlePrimaryAction()" (secondaryActionClick)="handleSecondaryAction()"> </app-server-error> `,
})
export class CustomErrorComponent {
    primaryAction: ServerErrorAction = {
        text: "Reload Page",
        icon: "refresh",
        cssClass: "bg-green-600 hover:bg-green-700",
    };

    secondaryAction: ServerErrorAction = {
        text: "Contact Support",
        icon: "support",
        cssClass: "bg-blue-600 hover:bg-blue-700",
    };

    handlePrimaryAction(): void {
        window.location.reload();
    }

    handleSecondaryAction(): void {
        // Open support page or contact form
    }
}
```

## HTTP Interceptor Integration

### Global Error Handler

```typescript
import { Injectable } from "@angular/core";
import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";
import { ErrorHandlingService } from "../error/error-handling.service";

export const serverErrorInterceptor: HttpInterceptorFn = (req, next) => {
    const router = inject(Router);
    const errorService = inject(ErrorHandlingService);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 502 || error.status === 503 || error.status === 504) {
                const errorInfo = errorService.processError(error);

                // Navigate to error page with error info
                router.navigate(["/error"], {
                    state: { errorInfo },
                });
            }

            return throwError(() => error);
        })
    );
};
```

### Error Page Component

```typescript
import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { Location } from "@angular/common";
import { ErrorInfo } from "../../core/error/error-handling.service";

@Component({
    selector: "app-error-page",
    template: ` <app-server-error [errorInfo]="errorInfo" (primaryActionClick)="retryLastAction()" (secondaryActionClick)="goHome()"> </app-server-error> `,
})
export class ErrorPageComponent implements OnInit {
    errorInfo?: ErrorInfo;

    constructor(private router: Router, private location: Location) {}

    ngOnInit(): void {
        // Get error info from navigation state
        const navigation = this.router.getCurrentNavigation();
        this.errorInfo = navigation?.extras?.state?.["errorInfo"];
    }

    retryLastAction(): void {
        this.location.back();
    }

    goHome(): void {
        this.router.navigate(["/"]);
    }
}
```

## Component Inputs and Outputs

### Inputs

| Property           | Type                 | Default                                          | Description                                 |
| ------------------ | -------------------- | ------------------------------------------------ | ------------------------------------------- |
| `errorInfo`        | `ErrorInfo?`         | `undefined`                                      | Error information from ErrorHandlingService |
| `title`            | `string?`            | `undefined`                                      | Custom title override                       |
| `description`      | `string?`            | `undefined`                                      | Custom description override                 |
| `illustration`     | `string`             | `'assets/images/illustrations/server-error.svg'` | Path to illustration image                  |
| `illustrationAlt`  | `string`             | `'Server error illustration'`                    | Alt text for illustration                   |
| `primaryAction`    | `ServerErrorAction?` | Auto-generated                                   | Primary action button config                |
| `secondaryAction`  | `ServerErrorAction?` | Auto-generated                                   | Secondary action button config              |
| `showIllustration` | `boolean`            | `true`                                           | Whether to show the illustration            |
| `containerClass`   | `string`             | `''`                                             | Additional CSS classes for container        |

### Outputs

| Event                  | Type                 | Description                              |
| ---------------------- | -------------------- | ---------------------------------------- |
| `primaryActionClick`   | `EventEmitter<void>` | Emitted when primary action is clicked   |
| `secondaryActionClick` | `EventEmitter<void>` | Emitted when secondary action is clicked |

### ServerErrorAction Interface

```typescript
interface ServerErrorAction {
    text: string; // Button text
    icon?: string; // Material icon name
    cssClass?: string; // Additional CSS classes
    enabled?: boolean; // Whether button is enabled (default: true)
}
```

## Best Practices

1. **Use with ErrorHandlingService**: Always prefer using the centralized error service for consistency.

2. **Provide Meaningful Actions**: Ensure action buttons provide clear next steps for users.

3. **Custom Illustrations**: Replace the default illustration with one that matches your brand.

4. **Accessibility**: The component includes proper ARIA labels and keyboard navigation.

5. **Responsive Design**: The component is fully responsive and works on all device sizes.

6. **Error Recovery**: Always provide a way for users to retry or navigate away from the error state.

## Styling Customization

The component uses Tailwind CSS classes and can be customized by:

1. **Container Classes**: Use the `containerClass` input to add custom styles.

2. **Button Styles**: Customize button appearance using the `cssClass` property in action objects.

3. **Override Styles**: Create custom CSS in your component's styles to override default appearance.

Example custom styling:

```scss
::ng-deep app-server-error {
    .server-error-container {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

        .bg-white {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
        }
    }
}
```
