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

/**
 * Participant count evolution interface
 */
export interface ParticipantCountEvolution {
  success: boolean;
  data: any[];
  message: string;
}

/**
 * Participants by institution response interface
 */
export interface ParticipantsByInstitution {
  success: boolean;
  data: any[];
  count: number;
  message: string;
}

/**
 * Participant selection rate response interface
 */
export interface ParticipantSelectionRateResponse {
  success: boolean;
  data: any[];
  message: string;
}

/**
 * Participant growth rate response interface
 */
export interface ParticipantGrowthRateResponse {
  success: boolean;
  data: any[];
  message: string;
}

/**
 * Selected participants count response interface
 */
export interface SelectedParticipantsCountResponse {
  success: boolean;
  data: any[];
  message: string;
}

/**
 * Selection rate comparison response interface
 */
export interface SelectionRateComparisonResponse {
  success: boolean;
  data: any[];
  message: string;
}

/**
 * Participant evolution status response interface
 */
export interface ParticipantEvolutionStatusResponse {
  success: boolean;
  data: any[];
  message: string;
}

/**
 * Participant status by period interface
 */
export interface ParticipantStatusByPeriod {
  period: string;
  month: number;
  year: number;
  total: number;
  byStatus: {
    pending: number;
    invited: number;
    registered: number;
    approved: number;
    preselected: number;
    rejected: number;
    completed: number;
  };
}

/**
 * Participant evolution by program response interface
 */
export interface ParticipantEvolutionByProgramResponse {
  success: boolean;
  data: {
    programId: string;
    programName: string;
    period: string;
    evolution: ParticipantStatusByPeriod[];
    summary: {
      currentTotal: number;
      currentByStatus: {
        pending: number;
        invited: number;
        registered: number;
        approved: number;
        preselected: number;
        rejected: number;
        completed: number;
      };
      availableStatuses: string[];
    };
  };
  message: string;
}