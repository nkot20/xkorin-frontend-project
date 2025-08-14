export interface UserState {
  userType: 'usager' | 'institution' | null;
  currentUser: UserData | null;
  isLoading: boolean;
  error: string | null;
  isSaving: boolean;
}

export interface UserData {
  user: User;
  usager?: Usager;
  company?: Company;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  status: string;
  gender?: string;
  mobile_no?: string;
  country_code?: string;
  user_address?: string;
}

export interface Usager {
  _id: string;
  profil_id: string;
  mobile_no?: string;
  level_of_education?: string;
  matrimonial_status?: string;
  function?: string;
  birthdate?: Date;
  gender?: string;
  location?: Location;
}

export interface Company {
  _id: string;
  name: string;
  email: string;
  status: string;
  phoneNumber?: string;
  address?: string;
  country?: string;
  agreements?: any;
  description?: string;
  customization?: Customization;
}

export interface Location {
  name: string;
  coordinates: {
    type: string;
    coordinates: number[];
  };
}

export interface Customization {
  logo?: string;
  signature?: string;
}

export interface UpdateUserPayload {
  // User data
  name: string;
  email: string;
  avatar?: string;
  status: string;
  gender?: string;
  mobile_no?: string;
  country_code?: string;
  user_address?: string;
  
  // Usager data
  function?: string;
  level_of_education?: string;
  matrimonial_status?: string;
  birthdate?: Date;
  location?: Location;
  
  // Company data
  phoneNumber?: string;
  address?: string;
  country?: string;
  description?: string;
  customization?: Customization;
}









