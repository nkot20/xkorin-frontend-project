import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';

export interface ServerErrorConfig {
    title?: string;
    message?: string;
    illustration?: string;
    showRetryButton?: boolean;
    showContactSupport?: boolean;
}

@Component({
    selector: 'app-server-error',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatButtonModule],
    templateUrl: './server-error.component.html',
    styleUrls: ['./server-error.component.scss'],
})
export class ServerErrorComponent implements OnInit {
    /**
     * Error object from HTTP request
     */
    @Input() error: any = null;

    /**
     * Custom configuration for the error display
     */
    @Input() config: ServerErrorConfig = {};

    /**
     * Event emitted when retry button is clicked
     */
    @Output() retryClick = new EventEmitter<void>();

    /**
     * Event emitted when contact support is clicked
     */
    @Output() contactSupportClick = new EventEmitter<void>();

    // Default configuration
    defaultConfig: ServerErrorConfig = {
        title: 'Server Unavailable',
        message:
            "We're experiencing technical difficulties. Our team has been notified and is working to resolve this issue.",
        illustration: 'assets/images/illustration/server-error.svg',
        showRetryButton: true,
        showContactSupport: true,
    };

    // Processed error information
    processedError: any = null;
    isRetrying: boolean = false;

    constructor(private errorHandlingService: ErrorHandlingService) {}

    ngOnInit(): void {
        this.processError();
    }

    /**
     * Process the error using the centralized error handling service
     */
    private processError(): void {
        if (this.error) {
            this.processedError = this.errorHandlingService.processError(
                this.error
            );
        }
    }

    /**
     * Get the appropriate title based on error type
     */
    get displayTitle(): string {
        if (this.config.title) {
            return this.config.title;
        }

        if (this.isServerDown()) {
            return 'Server Temporarily Unavailable';
        }

        if (this.isCorsError()) {
            return 'Connection Issue Detected';
        }

        return this.defaultConfig.title!;
    }

    /**
     * Get the appropriate message based on error type
     */
    get displayMessage(): string {
        if (this.config.message) {
            return this.config.message;
        }

        if (this.isServerDown()) {
            return "Our servers are currently experiencing issues. We're working hard to restore service as quickly as possible. Please try again in a few minutes.";
        }

        if (this.isCorsError()) {
            return "We're having trouble connecting to our servers. This is likely a temporary issue that our technical team is already addressing.";
        }

        return this.processedError?.message || this.defaultConfig.message!;
    }

    /**
     * Get the illustration path
     */
    get displayIllustration(): string {
        return this.config.illustration || this.defaultConfig.illustration!;
    }

    /**
     * Check if retry button should be shown
     */
    get showRetryButton(): boolean {
        return (
            this.config.showRetryButton ?? this.defaultConfig.showRetryButton!
        );
    }

    /**
     * Check if contact support button should be shown
     */
    get showContactSupport(): boolean {
        return (
            this.config.showContactSupport ??
            this.defaultConfig.showContactSupport!
        );
    }

    /**
     * Check if the error is a server down error (502, 503, etc.)
     */
    private isServerDown(): boolean {
        return (
            this.error?.status === 502 ||
            this.error?.status === 503 ||
            this.error?.status === 504 ||
            this.error?.message?.includes('ERR_FAILED')
        );
    }

    /**
     * Check if the error is a CORS error
     */
    private isCorsError(): boolean {
        return (
            this.error?.message?.includes('CORS') ||
            this.error?.message?.includes('Access-Control-Allow-Origin') ||
            this.error?.status === 0
        );
    }

    /**
     * Get the status code for display
     */
    get errorStatusCode(): string | null {
        if (this.error?.status && this.error.status !== 0) {
            return `Error ${this.error.status}`;
        }
        return null;
    }

    /**
     * Handle retry button click
     */
    onRetryClick(): void {
        this.isRetrying = true;
        this.retryClick.emit();

        // Reset retry state after 3 seconds
        setTimeout(() => {
            this.isRetrying = false;
        }, 3000);
    }

    /**
     * Handle contact support click
     */
    onContactSupportClick(): void {
        this.contactSupportClick.emit();
    }

    /**
     * Get estimated resolution time based on error type
     */
    get estimatedResolution(): string {
        if (this.isServerDown()) {
            return 'Usually resolved within 15-30 minutes';
        }
        if (this.isCorsError()) {
            return 'Usually resolved within 5-10 minutes';
        }
        return "We're working to resolve this quickly";
    }
}
