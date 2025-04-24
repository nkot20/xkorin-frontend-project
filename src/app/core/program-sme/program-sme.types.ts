import { AssessmentCriteria } from '../assessment-criteria/assessment-criteria.types';
import { EligibilityCriteria } from '../eligibility-criteria/eligibility-criteria.types';
import { Institution } from '../institution/institution.type';
import { Phase } from '../phase/phase.types';

export interface Program {
    _id: string;
    institutionId: string;
    name: string;
    archived: boolean;
    amount: number;
    numberOfParticipants: number;
    status: string;
    aim: string;
    acronym: string;
    startDate: string;
    endDate: string;
    coordinatorName: string;
    description: string;
    generalObjectives: string;
    imprintIds: string[];
    numberOfEvaluationsForParticipant: number;
    usagers: any[];
    createdAt: string;
    updatedAt: string;
    code: string;
    __v: number;
}

export interface ProgramDetails {
    program: Program;
    eligibilityCriteria: EligibilityCriteria[];
    assessmentCriteria: AssessmentCriteria[];
    phases: Phase[];
    institution: Institution;
}

// Manage the state
export interface ProgramState {
    // opened program list
    programs: Program[];
    listLoading: boolean;

    // opened program detail
    programDetails: ProgramDetails | null;
    detailsLoading: boolean;

    // eligibility criteria list
    eligibilityCriteria: any[] | null;
    criteriaLoading: boolean;

    // application submit
    applicationSubmitting: boolean;
    applicationSuccess: boolean;
    applicationError: string | null;
    applicationResponse: any | null;

    error: string | null;
}

// apllication form data
export interface ApplicationPayload {
    projectId: string;
    formData: any;
    requestedAmount: number;
}

export interface Application {
    id: number;
    logo: string;
    programName: string;
    programType: string;
    ministry: string;
    progression: number;
    currentPhase: string;
    project: string;
    submittedDate: string;
    supportAmount: string;
    status: string;
}
