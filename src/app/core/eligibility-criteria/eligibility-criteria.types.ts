import { StandardField } from '../standardField/standardField.types';

export interface EligibilityCriteria {
  _id: string;
  programId: string;
  standardFieldId: StandardField;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface Criterion {
  id: string;
  programId: string;
  entity: string;
  isActive: boolean;
  field: {
    id: string;
    key: string | null;
    name: string;
    label: string;
    type: string | null;
    dataType: string | null;
    description: string;
  };
  option: {
    id: string;
    value: number;
    label: string;
    isImportant: boolean;
  };
  validationRules: {
    type: string;
    value: any;
    values: string[];
    errorMessage: string;
  }[];
  createdAt: string;
  updatedAt: string;
  // Legacy fields for backward compatibility
  fieldId?: string;
  fieldName?: string;
  displayName?: string;
  description?: string;
  type?: string;
  options?: string[];
  userValue?: any;
  isPreFilled?: boolean;
}
