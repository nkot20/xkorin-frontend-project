import { AssessmentCriteria } from '../assessment-criteria/assessment-criteria.types';
import { EligibilityCriteria } from '../eligibility-criteria/eligibility-criteria.types';
import { Institution } from '../institution/institution.type';
import { Phase } from '../phase/phase.types';
import { Step } from '../step/step.types';
// ****************************************** Program *****************************************************
export interface Program {
    _id: string;
    id?: string;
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
    activitySector?: string;
}

// program details
export interface ProgramDetails {
    program: Program;
    eligibilityCriteria: EligibilityCriteria[];
    assessmentCriteria: AssessmentCriteria[];
    phases: Phase[];
    institution: Institution;
}

// Manage the state of the program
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

// to remove when we will have backend connection
export interface Application {
    id: string;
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

export interface ApplicationDetails {
    id: string;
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

    // Phase details
    phases: Phase[];

    // Documents
    documents: Document[];

    // Key information
    keyInformation: KeyInformation;

    // Program details
    programDescription: string;
    generalObjective: string;
    specificObjectives: string[];

    // Criteria
    eligibilityCriteria: Criterion[];
    evaluationCriteria: Criterion[];

    // Managers
    programManagers: ProgramManager[];

    // Sectors
    sectors: string[];
}

export interface Document {
    id: string;
    name: string;
    date: string;
    type: string;
    url?: string;
}

export interface KeyInformation {
    submissionDate: string;
    closingDate: string;
    supportRequested: string;
    participantsSought: number;
    programDuration: string;
}

export interface Criterion {
    id: number;
    description: string;
    checked?: boolean;
}

export interface ProgramManager {
    role: string;
    name: string;
}
