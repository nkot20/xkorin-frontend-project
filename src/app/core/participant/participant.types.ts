export type ParticipantStatus = 'PENDING' | 'INVITED' | 'REGISTERED' | 'COMPLETED';

export interface Participant {
  _id?: string;
  email: string;
  tel?: string;
  code?: string;
  programId: string;
  promoterName?: string;
  companyName?: string;
  status?: ParticipantStatus;
  invitationSentAt?: Date | null;
  registeredAt?: Date | null;
  completedAt?: Date | null;
  formData?: any;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Status count interface for phase statistics
 */
export interface StatusCount {
  status: string;
  count: number;
}

/**
 * Step statistics interface
 */
export interface StepStatistics {
  stepId: string;
  statuses: StatusCount[];
}

/**
 * Phase statistics interface
 */
export interface PhaseStatistics {
  phaseId: string;
  phaseName: string;
  statuses: StatusCount[];
  steps: StepStatistics[];
}


/**
 * Participants by phase response interface
 */
export interface ParticipantsByPhaseResponse {
  success: boolean;
  data: PhaseStatistics[];
  message: string;
}
