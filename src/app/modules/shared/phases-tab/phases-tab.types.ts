// Represents a clickable action button for a step
export interface PhaseAction {
    label: string; // e.g., "Apply", "Start Evaluation"
    action: () => void; // The function to execute on click
    color: 'primary' | 'accent' | 'warn'; // Material button color
    disabled: boolean;
}

// Represents a single step within a phase for display purposes
export interface PhaseStepView {
    id: string;
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    // A clear status to drive the UI (colors, icons)
    status: 'completed' | 'in_progress' | 'pending' | 'locked';
    actions?: PhaseAction[];
}

// Represents a single phase for display purposes
export interface PhaseView {
    id: string;
    title: string;
    description: string;
    isCurrent: boolean; // Used to auto-expand the current phase
    steps: PhaseStepView[];
}

// This is the final data object the component will receive as an @Input
export interface PhasesTabData {
    phases: PhaseView[];
}
