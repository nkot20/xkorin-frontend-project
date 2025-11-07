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
  description?: {
    fr?: string;
    en?: string;
    [key: string]: string | undefined;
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
  importanceQuestions?: Question[];
  importanceProgress?: number;
  objective?: string;
  definition?: string;
}

export interface Child {
  _id: string;
  name: string;
  label: string;
  isAddedByCompany: boolean;
  dafaultWeight: number;
  definition?: string;
  isFactor: boolean;
  parent?: string;
  children: any[];
  questions: Question[];
  finished?: boolean;
  progress?: number;
  hasNoQuestions?: boolean;
}

export interface Question {
  _id: string;
  type: string;
  weighting: boolean;
  label: string;
  variableId: string;
  profilId: string;
  selectedOption?: Option;
  finished?: boolean;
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
