/**
 * Step interface
 * Represente a step in a phase
 */

export interface Step {
    _id: string;
    name: string;
    phaseId: string;
    createdAt?: Date;
    updatedAt?: Date;
}

/**
 * Énumération pour les types d'étapes
 * (Vous pouvez ajouter des types spécifiques si nécessaire)
 */
export enum StepType {
    APPLICATION = 'APPLICATION',
    PRESELECTION = 'PRESELECTION',
    SELECTION = 'SELECTION',
    EVALUATION = 'EVALUATION',
    IMPLEMENTATION = 'IMPLEMENTATION',
    MONITORING = 'MONITORING',
    CLOSURE = 'CLOSURE'
}
