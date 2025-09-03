import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { PhasesTabData } from './phases-tab.types';

@Component({
    selector: 'app-phases-tab',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatButtonModule, DatePipe],
    templateUrl: './phases-tab.component.html',
})
export class PhasesTabComponent implements OnChanges {
    @Input() data: PhasesTabData | null = null;

    // Manages which phases are expanded in the UI
    expandedPhases: Set<string> = new Set();

    ngOnChanges(): void {
        // Auto-expand the current phase when data is loaded
        if (this.data?.phases) {
            const currentPhase = this.data.phases.find((p) => p.isCurrent);
            if (currentPhase && this.expandedPhases.size === 0) {
                this.expandedPhases.add(currentPhase.id);
            }
        }
    }

    /**
     * Toggles the expansion state of a phase panel.
     * @param phaseId The ID of the phase to toggle.
     */
    togglePhase(phaseId: string): void {
        if (this.expandedPhases.has(phaseId)) {
            this.expandedPhases.delete(phaseId);
        } else {
            this.expandedPhases.add(phaseId);
        }
    }

    /**
     * Checks if a specific phase is currently expanded.
     * @param phaseId The ID of the phase to check.
     * @returns True if the phase is expanded, otherwise false.
     */
    isPhaseExpanded(phaseId: string): boolean {
        return this.expandedPhases.has(phaseId);
    }
}
