/**
 * Interface for a standard field which can be used for the eligibility criteria
 */
export interface StandardField {
  _id: string;
  name: string;
  description: string;
  type: FieldType;
  options?: string[];
  applicableFor?: string[];
  entity?: string[];
  createdAt?: Date;
  updatedAt?: Date;
  __v?: number;
}

/**
 * Enumeration for the types of the disponibles fields
 */
export enum FieldType {
  TEXT = 'TEXT',
  NUMBER = 'NUMBER',
  DATE = 'DATE',
  BOOLEAN = 'BOOLEAN',
  SELECT = 'SELECT',
  MULTI_SELECT = 'MULTI_SELECT',
  RANGE = 'RANGE',
  EMAIL = 'EMAIL',
  PHONE = 'PHONE',
  URL = 'URL',
}
