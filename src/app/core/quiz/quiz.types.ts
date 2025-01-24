import { Option } from '../option/option.types';

export interface Quiz {
    currentImprint?: Imprint;
    currentVariable?: Variable;
    currentChild?: Child;
    currentQuestionIndex: number;
}

export interface Imprint {
    _id: string;
    name: string;
    number: number;
    color: string;
    createdAt: string;
    updatedAt: string;
    progress?: number;
    status?: 'completed' | 'in-progress' | 'not-started';
    isExpanded?: boolean;
}

export interface Variable {
    _id: string;
    name: string;
    isAddedByCompany: boolean;
    dafaultWeight: number;
    isFactor: boolean;
    children: string[];
    imprintId: string;
    createdAt: string;
    progress?: number;
}

export interface Child {
    _id: string;
    name: string;
    isFactor: boolean;
    questions: Question[];
    score?: string;
    maxScore?: number;
}

export interface Question {
    _id: string;
    type: string;
    weighting: boolean;
    label: string;
    selectedOption?: Option | null;
}

export interface AssessmentInfo {
    business: string;
    objective: string;
    institution: string;
    program: string;
}
