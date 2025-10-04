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
  phases: Phase[];
  candidature: Candidature;
  programDetail: ProgramDetails;
  currentPhase?: {
    _id: string;
    name: string;
    number: number;
    status: string;
    isCurrentPhase: boolean;
    startDate: string;
    endDate: string;
    createdAt: string;
    updatedAt: string;
  };
  currentStep?: {
    _id: string;
    name: string;
    number: number;
    status: string;
    isCurrentStep: boolean;
    startDate: string;
    endDate: string;
    actions: any[];
    createdAt: string;
    updatedAt: string;
  };
}
