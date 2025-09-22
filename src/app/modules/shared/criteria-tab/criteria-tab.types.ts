export interface ValidationRule {
  type: string;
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
  optionId?: {
    value: number;
    fr?: string;
    en?: string;
  };
}

export interface CriteriaTabData {
  eligibilityCriteria: EligibilityCriterion[];
  assessmentCriteria: AssessmentCriterion[];
  isInstitutionView?: boolean; // Whether this is being used by an institution
}
