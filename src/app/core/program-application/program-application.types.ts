// ****************************************** Program Applied *****************************************************

import { Phase } from '../phase/phase.types';
import { Step } from '../step/step.types';
import { ProgramProject, Project } from '../projects/project.types';
import { Program, ProgramDetails } from '../program-sme/program-sme.types';

// apllication form data
export interface ApplicationPayload {
    projectId: string;
    formData: any;
    requestedAmount: number;
}

// Program-applied list
export interface CandidatureResponse {
    candidatures: Candidature[];
}

export interface Candidature {
    programProject: ProgramProject;
    program: Program;
    project: Project;
    currentPhase?: Phase;
    currentStep?: Step;
}

// Manage the state of Application
export interface ApplicationState {
    // application submit
    // applicationSubmitting: boolean;
    // applicationSuccess: boolean;
    // applicationError: string | null;
    // applicationResponse: any | null;

    // Program applied list
    candidatures: Candidature[];
    loading: boolean;
    error: string | null;

    // program applied detail
    candidatureDetail: CandidatureDetail | null;
    detailLoading: boolean;
    detailError: string | null;
}

export interface CandidatureDetail {
    programProject: ProgramProject;
    program: Program;
    project: Project;
    phases: ProgramPhase[];
    candidature: Candidature;
    programDetail: ProgramDetails;
}

// beacause the back dont want to understand that return structure must be respect model!!!!!!!!!!!!!!!!!!
export interface ProgramPhase {
    phaseId: string;
    phaseName: string;
    phaseOrder: number;
    status: string;
    steps: ProgramStep[];
    isCurrentPhase: boolean;
}

export interface ProgramStep {
    stepId: string;
    stepName: string;
    status: string;
    isCurrentStep: boolean;
}
