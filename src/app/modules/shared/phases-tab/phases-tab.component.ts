import { Component, Input, OnChanges, Output, EventEmitter } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { PhasesTabData, PhaseAction } from './phases-tab.types';

@Component({
  selector: 'app-phases-tab',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatMenuModule, DatePipe],
  templateUrl: './phases-tab.component.html',
})
export class PhasesTabComponent implements OnChanges {
  @Input() data: PhasesTabData | null = null;
  @Input() showInstitutionFeatures: boolean = false; // Whether to show institution-specific features

  // Output events for parent components to handle
  @Output() phaseAction = new EventEmitter<{ action: string; phaseId: string; stepId?: string }>();
  @Output() createPhase = new EventEmitter<void>();
  @Output() editPhase = new EventEmitter<string>();
  @Output() deletePhase = new EventEmitter<string>();
  @Output() editStep = new EventEmitter<{ phaseId: string; stepId: string }>();
  @Output() deleteStep = new EventEmitter<{ phaseId: string; stepId: string }>();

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

  /**
   * Handles phase-level actions
   */
  onPhaseAction(action: PhaseAction, phaseId: string): void {
    this.phaseAction.emit({ action: action.label, phaseId });
  }

  /**
   * Handles step-level actions
   */
  onStepAction(action: PhaseAction, phaseId: string, stepId: string): void {
    this.phaseAction.emit({ action: action.label, phaseId, stepId });
  }

  /**
   * Handles creating a new phase
   */
  onCreatePhase(): void {
    this.createPhase.emit();
  }

  /**
   * Handles editing a phase
   */
  onEditPhase(phaseId: string): void {
    this.editPhase.emit(phaseId);
  }

  /**
   * Handles deleting a phase
   */
  onDeletePhase(phaseId: string): void {
    this.deletePhase.emit(phaseId);
  }

  /**
   * Handles editing a step
   */
  onEditStep(phaseId: string, stepId: string): void {
    this.editStep.emit({ phaseId, stepId });
  }

  /**
   * Handles deleting a step
   */
  onDeleteStep(phaseId: string, stepId: string): void {
    this.deleteStep.emit({ phaseId, stepId });
  }

  /**
   * Checks if institution features should be shown
   */
  shouldShowInstitutionFeatures(): boolean {
    return this.showInstitutionFeatures || this.data?.isInstitutionView === true;
  }
}
