export interface Option {
    _id: string;
    label: string;
    value: number;
    isItImportant: boolean;
    position?: 'left' | 'center' | 'right';
    type?: 'Importance' | 'Assessment';
    createdAt?: string;
    updatedAt?: string;
}
