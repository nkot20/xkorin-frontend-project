export interface ValidationRule {
  type: string;
  value?: string[];
  values?: string[];
}

export interface StandardFieldId {
  type: string;
  options?: string[];
}

export interface EligibilityCriterion {
  id?: string;
  name: string;
  description?: string;
  checked?: boolean;
  standardFieldId?: StandardFieldId;
  validationRules?: ValidationRule[];
}

export interface AssessmentCriterion {
  id?: string;
  name?: string;
  description: string;
  option?: {
    value: number;
    fr?: string;
    en?: string;
  };
}

export interface CriteriaTabData {
  eligibilityCriteria: {
    applicantCriteria: EligibilityCriterion[];
    projectCriteria: EligibilityCriterion[];
  };
  assessmentCriteria: AssessmentCriterion[];
  isInstitutionView?: boolean; // Whether this is being used by an institution
}
