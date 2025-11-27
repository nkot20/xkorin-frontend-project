export interface Profil {
  _id: string;
  label?: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  en?: string;
  fr?: string;
}

export interface ProfilSubcategory {
  _id: string;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  en?: string;
  fr?: string;
  label?: string;
  role?: number[];
  profil?: Profil;
}

export interface ProfilResponse {
  profil?: Profil;
  subcategory?: ProfilSubcategory;
  translation: string;
}
