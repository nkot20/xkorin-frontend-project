/**
 * Phase interface
 * Represente the phase of a program
 */

import { Step } from '../step/step.types';

export interface Phase {
    _id: string;
    name: string;
    number?: number;
    programId?: string;
    startDate?: Date;
    endDate?: Date;
    steps?: Step[];
    createdAt?: Date;
    updatedAt?: Date;
    status?: 'completed' | 'in-progress' | 'pending';
    order?: number;
    __v?: number;
    isCurrentPhase?: boolean;
}

/**
 * Enumeration for the types of phases
 * Based on the phases observed on the application
 */
export enum PhaseType {
    IDENTIFICATION_OF_BENEFICIARIES = 'IDENTIFICATION_OF_BENEFICIARIES',
    PRE_FINANCING_SUPPORT = 'PRE_FINANCING_SUPPORT',
    FINANCING = 'FINANCING',
    POST_FINANCING_SUPPORT = 'POST_FINANCING_SUPPORT',
    COMPLETED = 'COMPLETED',
}

/**
 * Acronymes for the step's program
 */
export enum PhaseAcronym {
    IDENTIFICATION_OF_BENEFICIARIES = 'IdB',
    PRE_FINANCING_SUPPORT = 'PrFS',
    FINANCING = 'F',
    POST_FINANCING_SUPPORT = 'PoFS',
    COMPLETED = 'C',
}
