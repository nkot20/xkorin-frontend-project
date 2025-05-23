import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    FormsModule,
    ReactiveFormsModule,
    FormBuilder,
    FormGroup,
    FormArray,
    Validators,
} from '@angular/forms';
import {
    MatDialogModule,
    MatDialogRef,
    MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

export interface DialogData {
    variableName: string;
    variableId: string;
}

export interface MaterialItem {
    name: string;
    quantity: number;
    priceRange: string;
}

export interface FinancialItem {
    description: string;
    priceRange: string; // Changed from 'amount' to 'priceRange'
}

export interface NeedsData {
    description: string;
    resourceType: 'material' | 'financial' | 'both' | null;
    materialItems: MaterialItem[];
    financialItems: FinancialItem[];
}

@Component({
    selector: 'app-candidate-needs-form',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatInputModule,
        MatFormFieldModule,
        MatSelectModule,
    ],
    templateUrl: './candidate-needs-form.component.html',
    styleUrls: ['./candidate-needs-form.component.css'],
})
export class CandidateNeedsFormComponent implements OnInit {
    needsForm: FormGroup;
    selectedResourceType: 'material' | 'financial' | 'both' | null = null;

    priceRanges = [
        '1 $ - 10 $',
        '10 $ - 20 $',
        '20 $ - 50 $',
        '50 $ - 100 $',
        '100 $ - 500 $',
        '500 $ - 1000 $',
        '1000 $ +',
    ];

    constructor(
        private fb: FormBuilder,
        public dialogRef: MatDialogRef<CandidateNeedsFormComponent>,
        @Inject(MAT_DIALOG_DATA) public data: DialogData
    ) {
        this.needsForm = this.fb.group({
            description: ['', Validators.required],
            resourceType: [null],
            materialItems: this.fb.array([]),
            financialItems: this.fb.array([]),
        });
    }

    ngOnInit(): void {
        // Ne rien initialiser par défaut - l'utilisateur doit choisir
    }

    get materialItems(): FormArray {
        return this.needsForm.get('materialItems') as FormArray;
    }

    get financialItems(): FormArray {
        return this.needsForm.get('financialItems') as FormArray;
    }

    onResourceTypeChange(type: 'material' | 'financial' | 'both'): void {
        this.selectedResourceType = type;
        this.needsForm.patchValue({ resourceType: type });

        // Clear and reinitialize arrays based on selection
        this.clearArrays();

        if (type === 'material') {
            this.addMaterialItem();
        } else if (type === 'financial') {
            this.addFinancialItem();
        } else if (type === 'both') {
            this.addMaterialItem();
            this.addFinancialItem();
        }
    }

    private clearArrays(): void {
        while (this.materialItems.length !== 0) {
            this.materialItems.removeAt(0);
        }
        while (this.financialItems.length !== 0) {
            this.financialItems.removeAt(0);
        }
    }

    addMaterialItem(): void {
        const materialGroup = this.fb.group({
            name: ['', Validators.required],
            quantity: [null, [Validators.required, Validators.min(1)]],
            priceRange: ['', Validators.required],
        });
        this.materialItems.push(materialGroup);
    }

    removeMaterialItem(index: number): void {
        if (this.materialItems.length > 1) {
            this.materialItems.removeAt(index);
        }
    }

    addFinancialItem(): void {
        const financialGroup = this.fb.group({
            description: ['', Validators.required],
            priceRange: ['', Validators.required], // Changed from 'amount' to 'priceRange'
        });
        this.financialItems.push(financialGroup);
    }

    removeFinancialItem(index: number): void {
        if (this.financialItems.length > 1) {
            this.financialItems.removeAt(index);
        }
    }

    onCancel(): void {
        this.dialogRef.close();
    }

    onSave(): void {
        if (this.needsForm.valid && this.selectedResourceType) {
            const formValue = this.needsForm.value;
            const result: NeedsData = {
                description: formValue.description,
                resourceType: this.selectedResourceType,
                materialItems: formValue.materialItems || [],
                financialItems: formValue.financialItems || [],
            };
            this.dialogRef.close(result);
        }
    }

    getResourceTypeButtonClass(type: string): string {
        const baseClass =
            'px-4 py-3 text-sm font-medium rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2';

        if (this.selectedResourceType === type) {
            return `${baseClass} bg-blue-600 border-blue-600 text-white shadow-md`;
        }
        return `${baseClass} bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400`;
    }
}
