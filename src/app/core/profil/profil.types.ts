export interface Profil {
  _id: string;
  label?: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  en: string;
  fr: string;
}

export interface ProfilResponse {
  profil: Profil;
  translation: string;
}
