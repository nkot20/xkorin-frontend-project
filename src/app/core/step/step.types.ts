/**
 * Step interface
 * Represente a step in a phase
 */

export interface StatusStyle {
  textColor: string;
  backgroundColor: string;
  borderColor: string;
}

export interface PhaseInfo {
  _id: string;
  name: string;
  programStatusStyle: StatusStyle;
  userStatusStyle: StatusStyle;
  userStatus: string;
  createdAt: string;
  updatedAt: string;
  number: number;
  __v: number;
}

export interface Step {
  _id?: string;
  name?: string;
  stepId?: string;
  stepName?: string;
  phaseId?: PhaseInfo | string;
  createdAt?: Date;
  updatedAt?: Date;
  startDate?: string;
  endDate?: string;
  status?: 'completed' | 'in-progress' | 'pending';
  description?: string;
  isCurrentStep?: boolean;
  userStatus?: string;
  programStatusStyle?: StatusStyle;
  userStatusStyle?: StatusStyle;
  actions?: any[];
}

/**
 * Enumeration for the types of steps
 * (You can add specific types if necessary)
 */
export enum StepType {
  APPLICATION = 'APPLICATION',
  PRESELECTION = 'PRESELECTION',
  SELECTION = 'SELECTION',
  EVALUATION = 'EVALUATION',
  IMPLEMENTATION = 'IMPLEMENTATION',
  MONITORING = 'MONITORING',
  CLOSURE = 'CLOSURE',
}
