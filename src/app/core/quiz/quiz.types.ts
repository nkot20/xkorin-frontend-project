// quiz.types.ts
export interface Quiz {
    currentImprint: Imprint;
    currentVariable: Variable;
    currentChild: Child;
    currentQuestionIndex: number;
    allImprints: Imprint[];
}

export interface Imprint {
    _id: string;
    name: string;
    number: number;
    color: string;
    label?: string;
    progress: number;
    status: 'not-started' | 'in-progress' | 'completed';
    isExpanded: boolean;
    variables?: Variable[];
    imprintId?: {
        _id: string;
        name: string;
        number: number;
        color: string;
    };
}

export interface Variable {
    _id: string;
    name: string;
    label: string;
    isAddedByCompany: boolean;
    dafaultWeight: number;
    isFactor: boolean;
    children: Child[];
    imprintId: string;
    progress: number;
    status: 'not-started' | 'in-progress' | 'completed';
    isExpanded?: boolean;
    // new
    importanceQuestions?: Question[];
    importanceProgress?: number;
}

export interface Child {
    _id: string;
    name: string;
    label: string;
    isAddedByCompany: boolean;
    dafaultWeight: number;
    definition: string;
    isFactor: boolean;
    parent?: string;
    children: any[];
    questions: Question[];
    progress?: number;
}

export interface Question {
    _id: string;
    type: string;
    weighting: boolean;
    label: string;
    variableId: string;
    profilId: string;
    selectedOption?: Option;
}

export interface Option {
    _id: string;
    label: string;
    value: number;
}

export interface ImprintResponse {
    imprint: Imprint;
    variables: Variable[];
}
