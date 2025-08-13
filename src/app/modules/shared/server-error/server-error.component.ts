import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import {
    ErrorHandlingService,
    ErrorInfo,
} from '../../../core/error/error-handling.service';

export interface ServerErrorAction {
    text: string;
    icon?: string;
    cssClass?: string;
    enabled?: boolean;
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
     * Error information from the centralized error service
     */
    @Input() errorInfo?: ErrorInfo;

    /**
     * Custom title override (if not using ErrorInfo)
     */
    @Input() title?: string;

    /**
     * Custom description override (if not using ErrorInfo)
     */
    @Input() description?: string;

    /**
     * Path to the server error illustration
     */
    @Input() illustration: string =
        'assets/images/illustrations/server-error.svg';

    /**
     * Alt text for the illustration
     */
    @Input() illustrationAlt: string = 'Server error illustration';

    /**
     * Primary action button configuration
     */
    @Input() primaryAction?: ServerErrorAction;

    /**
     * Secondary action button configuration
     */
    @Input() secondaryAction?: ServerErrorAction;

    /**
     * Whether to show the illustration
     */
    @Input() showIllustration: boolean = true;

    /**
     * Custom CSS classes for the container
     */
    @Input() containerClass: string = '';

    /**
     * Event emitted when the primary action button is clicked
     */
    @Output() primaryActionClick = new EventEmitter<void>();

    /**
     * Event emitted when the secondary action button is clicked
     */
    @Output() secondaryActionClick = new EventEmitter<void>();

    /**
     * Computed display values
     */
    displayTitle: string = '';
    displayDescription: string = '';

    constructor(private errorHandlingService: ErrorHandlingService) {}

    ngOnInit(): void {
        this.setDisplayValues();
        this.setDefaultActions();
    }

    /**
     * Set display values based on ErrorInfo or custom inputs
     */
    private setDisplayValues(): void {
        if (this.errorInfo) {
            // Use ErrorInfo data
            this.displayTitle = this.getErrorTitle(this.errorInfo);
            this.displayDescription = this.getErrorDescription(this.errorInfo);
        } else {
            // Use custom inputs or defaults
            this.displayTitle = this.title || 'Server Temporarily Unavailable';
            this.displayDescription =
                this.description ||
                "We're experiencing technical difficulties. Please try again in a few moments.";
        }
    }

    /**
     * Set default actions if none provided
     */
    private setDefaultActions(): void {
        if (!this.primaryAction) {
            this.primaryAction = {
                text: 'Try Again',
                icon: 'refresh',
                cssClass: 'bg-blue-600 hover:bg-blue-700',
                enabled: true,
            };
        }

        if (!this.secondaryAction) {
            this.secondaryAction = {
                text: 'Go Back',
                icon: 'arrow_back',
                cssClass: 'bg-gray-600 hover:bg-gray-700',
                enabled: true,
            };
        }
    }

    /**
     * Get appropriate title based on error type
     */
    private getErrorTitle(errorInfo: ErrorInfo): string {
        switch (errorInfo.type) {
            case 'network':
                return 'Connection Problem';
            case 'backend':
                return 'Server Temporarily Unavailable';
            case 'timeout':
                return 'Request Timeout';
            case 'offline':
                return "You're Offline";
            default:
                return 'Service Unavailable';
        }
    }

    /**
     * Get appropriate description based on error type
     */
    private getErrorDescription(errorInfo: ErrorInfo): string {
        switch (errorInfo.type) {
            case 'network':
                return 'Unable to connect to our servers. Please check your internet connection and try again.';
            case 'backend':
                return "Our servers are experiencing temporary difficulties. We're working to resolve this issue.";
            case 'timeout':
                return 'The request took longer than expected. Please try again or check your connection.';
            case 'offline':
                return 'You appear to be offline. Please check your internet connection.';
            default:
                return "We're experiencing technical difficulties. Please try again in a few moments.";
        }
    }

    /**
     * Handle primary action click
     */
    onPrimaryActionClick(): void {
        this.primaryActionClick.emit();
    }

    /**
     * Handle secondary action click
     */
    onSecondaryActionClick(): void {
        this.secondaryActionClick.emit();
    }

    /**
     * Get button CSS classes
     */
    getButtonClasses(action: ServerErrorAction): string {
        const baseClasses =
            'flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-white font-semibold transition-all shadow-lg hover:shadow-xl';
        const customClasses =
            action.cssClass || 'bg-blue-600 hover:bg-blue-700';
        return `${baseClasses} ${customClasses}`;
    }

    /**
     * Check if we should show retry functionality
     */
    get canRetry(): boolean {
        return this.errorInfo?.canRetry || true;
    }

    /**
     * Check if error is temporary
     */
    get isTemporary(): boolean {
        return this.errorInfo?.isTemporary || true;
    }
}
