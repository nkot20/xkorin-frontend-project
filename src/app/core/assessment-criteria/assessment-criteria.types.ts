import { Option } from '../option/option.types';

export interface AssessmentCriteria {
  _id: string;
  title?: string;
  description: string;
  isActive: boolean;
  option?: {
    _id: string;
    value: number;
    fr?: string;
    en?: string;
  };
}
