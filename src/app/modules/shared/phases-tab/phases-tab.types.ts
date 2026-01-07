// Represents a clickable action button for a step
export interface PhaseAction {
  label: string; // e.g., "Apply", "Start Evaluation", "Manage Participants"
  action: () => void; // The function to execute on click
  // Material color tokens + custom Xkorin brand tokens
  color: 'primary' | 'accent' | 'warn' | 'xkorin-blue' | 'xkorin-green';
  disabled: boolean;
  // Institution-specific properties
  requiresInstitutionRole?: boolean; // Only show for institution users
  icon?: string; // Optional icon for the button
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
  // Current step indicator
  isCurrentStep?: boolean; // Whether this is the current step
  // Institution-specific properties
  participantCount?: number; // Number of participants in this step
  completionPercentage?: number; // Progress percentage for this step
  canEdit?: boolean; // Whether the step can be edited (institution only)
  canDelete?: boolean; // Whether the step can be deleted (institution only)
}

// Represents a single phase for display purposes
export interface PhaseView {
  id: string;
  title: string;
  description: string;
  isCurrent: boolean; // Used to auto-expand the current phase
  steps: PhaseStepView[];
  // Institution-specific properties
  totalParticipants?: number; // Total participants in this phase
  phaseProgress?: number; // Overall progress of the phase
  canManage?: boolean; // Whether the phase can be managed (institution only)
  phaseActions?: PhaseAction[]; // Actions available for the entire phase
}

// This is the final data object the component will receive as an @Input
export interface PhasesTabData {
  phases: PhaseView[];
  // Institution-specific properties
  isInstitutionView?: boolean; // Whether this is being used by an institution
  canCreatePhases?: boolean; // Whether new phases can be created
  canEditPhases?: boolean; // Whether phases can be edited
  canDeletePhases?: boolean; // Whether phases can be deleted
  globalActions?: PhaseAction[]; // Global actions for all phases
}
