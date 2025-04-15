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
