import { Institution } from '../institution/institution.type';

export interface Program {
  _id: string;
  institutionId?: Institution;
  name: string;
  archived: boolean;
  amount: number;
  numberOfParticipants?: number;
  status: string;
  code: string;
  acronym: string;
  startDate: Date;
  endDate: Date;
  logoProgram: string;
  coordinatorName: string;
  description: string;
  projectManagerName?: string;
  projectBeneficiaries?: string;
  executionLocation?: string;
  coordinatorSignature?: string;
  generalObjectives: string;
  specificObjectives?: string;
  targetInstitutionId?: Institution;
  imprintIds?: string[];
  numberOfEvaluationsForParticipant?: number;
  usagers?: string[];
  createdAt?: Date;
  updatedAt?: Date;
  // New criteria properties
  criteriaEligibility?: any[];
  criteriaAssessment?: any[];
}

export interface targetInstitution {
  _id?: string;
  name?: string;
}

export enum ProgramStatus {
  IDENTIFICATION_OF_BENEFICIARIES = 'IDENTIFICATION_OF_BENEFICIARIES',
  PRE_FINANCING_SUPPORT = 'PRE_FINANCING_SUPPORT',
  FINANCING = 'FINANCING',
  POST_FINANCING_SUPPORT = 'POST_FINANCING_SUPPORT',
  COMPLETED = 'COMPLETED',
}

export enum AimType {
  FINANCING = 'FINANCING',
  NETWORKING = 'NETWORKING',
  MENTORING = 'MENTORING',
  TRAINING = 'TRAINING',
  TECHNICAL_ASSISTANCE = 'TECHNICAL_ASSISTANCE',
}

/**
 * Gender statistics interface
 */
export interface GenderStats {
  male: {
    count: number;
    percentage: number;
  };
  female: {
    count: number;
    percentage: number;
  };
  other: {
    count: number;
    percentage: number;
  };
  unknown: {
    count: number;
    percentage: number;
  };
  total: number;
}

/**
 * Age statistics interface
 */
export interface AgeStats {
  average: number;
  min: number;
  max: number;
  ranges: {
    '18-25': number;
    '26-35': number;
    '36-45': number;
    '46-55': number;
    '56+': number;
    unknown: number;
  };
  count: number;
}

/**
 * Demographic statistics interface
 */
export interface DemographicStats {
  gender: GenderStats;
  age: AgeStats;
}

/**
 * Demographic statistics response interface
 */
export interface DemographicStatsResponse {
  success: boolean;
  stats: DemographicStats;
}

/**
 * Program step interface
 */
export interface ProgramStep {
  stepId: string;
  stepName: string;
  description: string;
  startDate: string;
  endDate: string;
  status: string;
}

/**
 * Program phase interface
 */
export interface ProgramPhase {
  id: string;
  phaseId: string;
  phaseName: string;
  description: string;
  startDate: string;
  endDate: string;
  status: string;
  order: number;
  steps: ProgramStep[];
}

/**
 * Phases with steps by program ID response interface
 */
export interface PhasesWithStepsByProgramIdResponse {
  success: boolean;
  phases: ProgramPhase[];
}

/**
 * Program participants by phase and step response interface
 */
export interface ProgramParticipantsByPhaseAndStepResponse {
  success: boolean;
  stats: any;
}

/**
 * Allocated to estimated ratio response interface
 */
export interface AllocatedToEstimatedRatioResponse {
  success: boolean;
  ratio: number;
}

/**
 * Active program count response interface
 */
export interface ActiveProgramCountResponse {
  success: boolean;
  count: number;
}

/**
 * Field type condition interface
 */
export interface FieldTypeCondition {
  conditions: string[];
  requiresCriteria: boolean;
  optional: boolean;
}

/**
 * Field types with conditions response interface
 */
export interface FieldTypesWithConditionsResponse {
  success: boolean;
  fieldTypes: Record<string, FieldTypeCondition>;
  fieldsWithoutCriteria: string[];
  summary: {
    totalTypes: number;
    optionalTypes: number;
    requiredTypes: number;
  };
}

/**
 * Condition option interface for UI display
 */
export interface ConditionOption {
  value: string;
  label: string;
}
