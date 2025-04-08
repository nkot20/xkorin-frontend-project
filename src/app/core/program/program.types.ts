import { Institution } from '../institution/institution.type';

export interface Program {
    _id: string;
    institutionId?: Institution;
    name: string;
    archived: boolean;
    amount: number;
    numberOfParticipants?: number;
    status: string;
    //aim: string;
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
    COMPLETED = 'COMPLETED'
}

export enum AimType {
    FINANCING = 'FINANCING',
    NETWORKING = 'NETWORKING',
    MENTORING = 'MENTORING',
    TRAINING = 'TRAINING',
    TECHNICAL_ASSISTANCE = 'TECHNICAL_ASSISTANCE'
}
