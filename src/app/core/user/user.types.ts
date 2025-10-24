import { Company } from '../company/company.types';
import { Person } from '../person/person.types';
import { Institution } from '../institution/institution.type';
import { Profil } from '../profil/profil.types';

export interface ProfileCompletionRecommendation {
  priority: 'high' | 'medium' | 'low';
  field: string;
  label: string;
}

export interface ProfileCompletionFields {
  total: number;
  completed: number;
  missing: string[];
}

export interface ProfileCompletionData {
  userType: string;
  isComplete: boolean;
  completionPercentage: number;
  totalFields: number;
  completedFields: number;
  requiredFields: ProfileCompletionFields;
  optionalFields: ProfileCompletionFields;
  recommendations: ProfileCompletionRecommendation[];
}

export interface ProfileCompletionResponse {
  message: string;
  data: ProfileCompletionData;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  status?: string;
  role?: number[];
  company?: Company;
  person?: Person;
  institution?: Institution;
  langage?: string;
  alreadyLogin?: boolean;
  usagerId?: string;
  institutionId?: string;
  employeeId?: string;
  juryId?: string;
  isTemporaryPassword?: boolean;
  firstLogin?: boolean;
  organization?: Organization;
  profil?: Profil[];
  gender?: string;
  mobile_no?: string;
  country_code?: string;
  // Simple onboarding fields (frontend-only)
  isFirstTimeUser?: boolean;
}

export interface Organization {
  id: string;
  name: string;
  legalName?: string;
  commercialName?: string;
  acronym?: string;
  email: string;
}
