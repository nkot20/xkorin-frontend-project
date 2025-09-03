import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

// Import Angular Material modules for icon and button
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-page-error',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatButtonModule],
    templateUrl: './page-error.component.html',
    // No custom styles needed, as we are using Tailwind utility classes directly.
    // The .scss file can be left empty or deleted.
})
export class PageErrorComponent {
    /**
     * The main title for the error state.
     * @default 'Oops, something went wrong'
     */
    @Input() title: string = 'Oops, something went wrong';

    /**
     * The detailed message explaining the error.
     */
    @Input() message: string =
        "We couldn't load the requested data. Please check your connection and try again.";

    /**
     * Event emitter for the retry action.
     * It fires when the user clicks the "Retry" button.
     */
    @Output() retry = new EventEmitter<void>();

    /**
     * Handles the click event on the retry button.
     */
    onRetryClick(): void {
        this.retry.emit();
    }
}
