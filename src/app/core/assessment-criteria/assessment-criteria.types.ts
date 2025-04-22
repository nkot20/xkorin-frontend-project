import { Option } from '../option/option.types';

export interface AssessmentCriteria {
    _id: string;
    programId: string;
    optionId: Option;
    description: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
}
