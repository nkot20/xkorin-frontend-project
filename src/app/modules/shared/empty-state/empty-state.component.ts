import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

export interface EmptyStateButton {
    text: string;
    icon?: string;
    cssClass?: string;
    enabled?: boolean;
}

@Component({
    selector: 'app-empty-state',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatButtonModule],
    templateUrl: './empty-state.component.html',
    styleUrls: ['./empty-state.component.scss'],
})
export class EmptyStateComponent {
    /**
     * Main title displayed in the empty state
     */
    @Input() title: string = 'No items found';

    /**
     * Description text displayed below the title
     */
    @Input() description: string =
        'There are no items to display at the moment.';

    /**
     * Path to the illustration image
     */
    @Input() illustration: string =
        'assets/images/illustration/empty-state-illustration 1.svg';

    /**
     * Alt text for the illustration
     */
    @Input() illustrationAlt: string = 'Empty state illustration';

    /**
     * Button configuration object
     */
    @Input() button?: EmptyStateButton;

    /**
     * Whether to show the illustration
     */
    @Input() showIllustration: boolean = true;

    /**
     * Custom CSS classes for the container
     */
    @Input() containerClass: string = '';

    /**
     * Event emitted when the action button is clicked
     */
    @Output() buttonClick = new EventEmitter<void>();

    /**
     * Handle button click event
     */
    onButtonClick(): void {
        this.buttonClick.emit();
    }

    /**
     * Get the default button CSS classes
     */
    getButtonClasses(): string {
        const defaultClasses =
            'flex items-center justify-center gap-3 px-8 py-4 rounded-xl text-white font-semibold transition-all shadow-lg hover:shadow-xl';
        const buttonClasses =
            this.button?.cssClass || 'bg-green-600 hover:bg-green-700';
        return `${defaultClasses} ${buttonClasses}`;
    }
}
