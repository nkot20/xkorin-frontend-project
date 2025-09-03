/**
 * Step interface
 * Represente a step in a phase
 */

export interface Step {
    _id?: string;
    name?: string;
    stepId?: string;
    stepName?: string;
    phaseId?: string;
    createdAt?: Date;
    updatedAt?: Date;
    startDate?: string;
    endDate?: string;
    status?: 'completed' | 'in-progress' | 'pending';
    description?: string;
    isCurrentStep?: boolean;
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
