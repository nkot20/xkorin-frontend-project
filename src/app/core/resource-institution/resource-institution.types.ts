/**
 * Types for Resource Institution module
 * Based on MongoDB schemas for resource management
 */

export type ResourceType = 'material' | 'financial' | 'both';

/**
 * Interface for material items
 */
export interface MaterialItem {
  _id?: string;
  name: string;
  quantity: number;
  priceRangeId: string; // ObjectId reference to NeedRange
}

/**
 * Interface for financial items
 */
export interface FinancialItem {
  _id?: string;
  description: string;
  price: number;
}

/**
 * Interface for financial needs (backward compatibility)
 */
export interface FinancialNeeds {
  description?: string;
  estimated?: number;
  audited?: number;
  allowed?: number;
}

/**
 * Interface for resource variables
 */
export interface ResourceVariable {
  _id?: string;
  variableId: string; // ObjectId reference to variables
  imprintId?: string; // ObjectId reference to imprints
  description?: string;
  resourceType: ResourceType;
  materialItems?: MaterialItem[];
  financialItems?: FinancialItem[];
  financial_needs?: FinancialNeeds;
}

/**
 * Main interface for Resources
 */
export interface ResourceInstitution {
  _id?: string;
  programProjectId: string; // ObjectId reference to ProgramProject
  variables?: ResourceVariable[];
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Interface for creating a new resource
 */
export interface CreateResourceInstitution {
  programProjectId: string;
  variables?: ResourceVariable[];
}

/**
 * Interface for updating a resource
 */
export interface UpdateResourceInstitution {
  programProjectId?: string;
  variables?: ResourceVariable[];
}

/**
 * Interface for resource institution response from API
 */
export interface ResourceInstitutionResponse {
  success: boolean;
  message?: string;
  data?: ResourceInstitution;
}

/**
 * Interface for list response from API
 */
export interface ResourceInstitutionListResponse {
  success: boolean;
  message?: string;
  data?: ResourceInstitution[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * Interface for resource statistics
 */
export interface ResourceStatistics {
  totalResources: number;
  materialResourcesCount: number;
  financialResourcesCount: number;
  bothResourcesCount: number;
  totalEstimatedValue: number;
  totalAuditedValue: number;
  totalAllowedValue: number;
}

/**
 * Interface for resource filters
 */
export interface ResourceFilters {
  programProjectId?: string;
  resourceType?: ResourceType;
  variableId?: string;
  imprintId?: string;
  search?: string;
}

/**
 * Interface for bulk operations
 */
export interface BulkResourceOperation {
  operation: 'create' | 'update' | 'delete';
  resources: ResourceInstitution[];
}

/**
 * Interface for resource validation errors
 */
export interface ResourceValidationError {
  field: string;
  message: string;
  value?: any;
}

/**
 * Interface for resource operation result
 */
export interface ResourceOperationResult {
  success: boolean;
  message?: string;
  errors?: ResourceValidationError[];
  data?: ResourceInstitution;
}
