import { Company } from '../company/company.types';
import { Person } from '../person/person.types';
import { Institution } from '../institution/institution.type';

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
  organization?: Organization;
  usager?: {
    profil_id: {
      id: string;
    }[];
  };
  // Simple onboarding fields (frontend-only)
  isFirstTimeUser?: boolean;
}

export interface Organization {
  id: string;
  name: string;
  email: string;
}
