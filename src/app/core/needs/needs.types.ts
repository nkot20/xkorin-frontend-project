// Price range models
export interface CurrencyRange {
    min: number;
    max: number;
    formatted: string;
    _id: string;
}

export interface PriceRange {
    _id: string;
    FCFA: CurrencyRange;
    USD: CurrencyRange;
}

// Need request models
export interface MaterialNeedItem {
    name: string;
    quantity: number;
    priceRangeId: string;
}

export interface FinancialNeedItem {
    description: string;
    priceRangeId: string;
}

export interface CreateNeedRequest {
    programProjectId: string;
    variableId: string;
    imprintId?: string;
    description: string;
    resourceType: 'material' | 'financial' | 'both';
    materialItems?: MaterialNeedItem[];
    financialItems?: FinancialNeedItem[];
}

// Form models
export interface MaterialFormItem {
    name: string;
    quantity: number;
    priceRangeId: string;
}

export interface FinancialFormItem {
    description: string;
    price: number;
}

export interface NeedsFormData {
    description: string;
    resourceType: 'material' | 'financial' | 'both' | null;
    materialItems: MaterialFormItem[];
    financialItems: FinancialFormItem[];
}

// Dialog data interface
export interface NeedsDialogData {
    variableName: string;
    variableId: string;
    programProjectId: string;
    imprintId?: string;
}

// State management
export interface NeedsState {
    loading: boolean;
    error: string | null;
    success: boolean;
    priceRanges: PriceRange[];
    priceRangesLoading: boolean;
    priceRangesError: string | null;
}
