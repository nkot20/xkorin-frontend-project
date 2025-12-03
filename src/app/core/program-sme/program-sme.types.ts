import { AssessmentCriteria } from '../assessment-criteria/assessment-criteria.types';
import { EligibilityCriteria } from '../eligibility-criteria/eligibility-criteria.types';
import { Institution } from '../institution/institution.type';
import { Phase } from '../phase/phase.types';
import { Step } from '../step/step.types';
import { User } from '../user/user.types';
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
  stakeholders?: Stakeholder[];
}

export interface Stakeholder {
  _id: string;
  role: string;
  user: User;
  status: string;
  isActive: boolean;
  displayName: string;
}

// program details
export interface ProgramDetails {
  program: Program;
  eligibilityCriteria: {
    total: number;
    applicantCriteria: EligibilityCriteria[];
    projectCriteria: EligibilityCriteria[];
    criteria: EligibilityCriteria[];
  };
  assessmentCriteria: {
    total: number;
    criteria: AssessmentCriteria[];
  };
  programSteps: {
    total: number;
    steps: ProgramStep[];
    phasesWithSteps: PhaseWithSteps[];
    currentPhase?: {
      _id: string;
      phaseName: string;
    };
    currentStep?: {
      _id: string;
      stepId: string;
      stepName: string;
      status: string;
      startDate: string;
      endDate: string;
      durationInDays: number;
    };
  };
  institution: Institution | null;
  stakeholders?: {
    total: number;
    stakeholders: Stakeholder[];
    byRole: {
      admin?: Stakeholder[];
      coordinator?: Stakeholder[];
      projectManager?: Stakeholder[];
    };
  };
  imprints?: any[];
  metadata?: {
    hasInstitution: boolean;
    hasEligibilityCriteria: boolean;
    hasAssessmentCriteria: boolean;
    hasProgramSteps: boolean;
    hasStakeholders: boolean;
    hasImprints: boolean;
  };
}

// Stakeholder interface
export interface Stakeholder {
  _id: string;
  role: string;
  status: string;
  isActive: boolean;
  displayName: string;
  permissions?: any;
  userOrganisation: {
    _id: string;
    function: string;
    role: string;
    status: string;
    organisation: {
      _id: string;
    };
    user: {
      _id: string;
      name: string;
      email: string;
      avatar: string;
      type: string;
    };
  };
  activationDate: string;
  isExpired: boolean;
  isAccessValid: boolean;
}

// New phase and step types
export interface ProgramStep {
  _id: string;
  programId: string;
  status: string;
  startDate: string;
  endDate: string;
  durationInDays: number;
  calculatedDuration: number;
  step: {
    _id: string;
    name: string;
    phase: {
      _id: string;
      name: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface PhaseWithSteps {
  phase: {
    _id: string;
    name: string;
  };
  steps: ProgramStep[];
  totalSteps: number;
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
