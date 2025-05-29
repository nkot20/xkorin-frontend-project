/**
 * Index interface for storing exam scores
 */
export interface Index {
  examId: string;
  score: number;
}

/**
 * Step Status type
 */
export type StepStatus = 'in_progress' | 'completed' | 'failed';

/**
 * Phase Status type
 */
export type PhaseStatus = 'in_progress' | 'completed' | 'failed';

/**
 * Step Status interface
 * Represents the status of a step within a phase
 */
export interface StepStatusData {
  stepId: string;
  status: StepStatus;
}

/**
 * Phase Status interface
 * Represents the status of a phase with its steps
 */
export interface PhaseStatusData {
  phaseId: string;
  status: PhaseStatus;
  steps: StepStatusData[];
}

/**
 * Audit interface
 */
export interface Audit {
  examId: string;
  score: number;
  createdAt: Date;
}

/**
 * Program Project interface
 * Represents the relationship between a program and a project
 * Includes tracking of different confidence indexes and phases/steps status
 */
export interface ProgramProject {
  _id?: string;
  programId: string;
  projectId: string;
  initialIndex?: Index | null;
  auditedIndex?: Index | null;
  lastIndex?: Index | null;
  phases_status: PhaseStatusData[];
  audits: Audit[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create Program Project DTO
 */
export interface CreateProgramProjectDTO {
  programId: string;
  projectId: string;
  initialIndex?: Index;
}

/**
 * Update Program Project DTO
 */
export interface UpdateProgramProjectDTO {
  initialIndex?: Index;
  auditedIndex?: Index;
  lastIndex?: Index;
  phases_status?: PhaseStatusData[];
}

/**
 * Update Phase Status DTO
 */
export interface UpdatePhaseStatusDTO {
  phaseId: string;
  status: PhaseStatus;
  steps?: StepStatusData[];
}

/**
 * Update Step Status DTO
 */
export interface UpdateStepStatusDTO {
  phaseId: string;
  stepId: string;
  status: StepStatus;
}

/**
 * Add Audit DTO
 */
export interface AddAuditDTO {
  examId: string;
  score: number;
}

/**
 * Program Project filter interface
 */
export interface ProgramProjectFilter {
  programId?: string;
  projectId?: string;
  phaseStatus?: PhaseStatus;
  stepStatus?: StepStatus;
}

/**
 * Program Project response interface
 */
export interface ProgramProjectResponse {
  success: boolean;
  message: string;
  data?: ProgramProject | ProgramProject[];
}

/**
 * Activity Sector interface
 */
export interface ActivitySector {
  _id: string;
  title: {
    fr: string;
    en: string;
  };
  count: number;
  percentage: number;
}

/**
 * Activity Sectors Response interface
 */
export interface ActivitySectorsResponse {
  success: boolean;
  totalProjects: number;
  sectors: ActivitySector[];
} 