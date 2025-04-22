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
    fieldId: string;
    fieldName: string;
    displayName: string;
    description: string;
    type: string;
    options: string[];
    validationRules: {
        type: string;
        values: string[];
        errorMessage: string;
    }[];
    userValue: any;
    isPreFilled: boolean;
}
