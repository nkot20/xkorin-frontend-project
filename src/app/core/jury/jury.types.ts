// Enum for jury roles
export enum JuryRoles {
    EVALUATOR = 'EVALUATOR', // Base role for everyone
    PRESIDENT = 'PRESIDENT',
    REPORTER = 'REPORTER',
}

// Interface for jury
export interface Jury {
  _id?: string;
  userId: string; // ObjectId referencing the users collection
  areaOfExpertise?: string;
  companyName?: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface for jury with user details
export interface JuryWithUserDetails extends Jury {
  userDetails?: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    // Add other user fields as needed
  };
}

// Interface for creating a new jury member
export interface CreateJury {
  userId: string;
  areaOfExpertise?: string;
  companyName?: string;
  isActive?: boolean;
}

// Interface for updating a jury member
export interface UpdateJury {
  areaOfExpertise?: string;
  companyName?: string;
  isActive?: boolean;
}

// Type for jury query parameters
export interface JuryQueryParams {
  userId?: string;
  areaOfExpertise?: string;
  companyName?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Interface for paginated jury response
export interface JuryPaginatedResponse {
  data: JuryWithUserDetails[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ====== New types for jury members list API ======

// Interface for user details in juryId
export interface JuryUserDetails {
  _id: string;
  name: string;
  email: string;
  status: string;
  mobile_no: string;
}

// Interface for jury details with populated user
export interface JuryDetails {
  _id: string;
  userId: JuryUserDetails;
  areaOfExpertise: string;
  companyName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

// Interface for program details
export interface ProgramDetails {
  _id: string;
  name: string;
  status: string;
  startDate: string;
  endDate: string;
  code: string;
}

// Interface for a jury member in the API response
export interface JuryMember {
  _id: string;
  juryId: JuryDetails | null;
  programId: ProgramDetails;
  roles: string[];
  expirationDate: string;
  isActive: boolean;
  activationDate: string;
  invitationAccepted?: boolean;
  isNewUser?: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
  invitationSentAt?: string;
  invitationToken?: string;
  tempPassword?: string;
  invitationAcceptedAt?: string;
}

// Interface for jury statistics
export interface JuryStatistics {
  _id: null;
  totalMembers: number;
  presidents: number;
  reporters: number;
  evaluators: number;
  validAccess: number;
  expiredAccess: number;
}

// Interface for jury members data in the API response
export interface JuryMembersData {
  juryMembers: JuryMember[];
  statistics: JuryStatistics;
}

// Interface for the complete API response of jury members
export interface JuryMembersResponse {
  success: boolean;
  message: string;
  data: JuryMembersData;
}

// Interface for creating a new jury member
export interface CreateJuryMember {
  name: string;
  email: string;
  mobile_no: string;
  areaOfExpertise?: string;
  companyName?: string;
  roles: string[];
}

// Interface for the data in the jury form modal
export interface JuryFormData {
  name: string;
  email: string;
  mobile_no: string;
  areaOfExpertise: string;
  companyName: string;
  expirationDate: string;
  juryFunction: string;
}

// ====== New types for the updated jury members API ======

// Interface for jury details in the new API structure
export interface NewJuryDetails {
  id: string;
  areaOfExpertise: string;
  companyName: string;
  isActive: boolean;
}

// Interface for user details in the new API structure
export interface NewUserDetails {
  id: string;
  name: string;
  email: string;
  mobile: string;
  status: string;
  isValided: boolean;
}

// Interface for program access details
export interface ProgramAccess {
  roles: string[];
  isActive: boolean;
  activationDate: string;
  expirationDate: string;
  invitationAccepted: boolean;
  invitationSentAt: string;
}

// Interface for metadata
export interface JuryMetadata {
  createdAt: string;
  updatedAt: string;
}

// Interface for a single jury member in the new API structure
export interface NewJuryMember {
  programJuryId: string;
  jury: NewJuryDetails;
  user: NewUserDetails;
  programAccess: ProgramAccess;
  metadata: JuryMetadata;
}

// Interface for the new API response structure
export interface NewJuryMembersResponse {
  success: boolean;
  message: string;
  data: NewJuryMember[];
}
