import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { Observable, of } from 'rxjs';

interface Variable {
    id: string;
    name: string;
    status: 'added' | 'not-added' | 'no-choice';
}

interface Dimension {
    id: string;
    name: string;
    variables: Variable[];
}

interface ModernizationImprint {
    id: string;
    name: string;
    status: 'current' | 'completed' | 'pending';
    dimensions: Dimension[];
}

interface ProgramData {
    title: string;
    description: string;
    imprints: ModernizationImprint[];
}

@Component({
    selector: 'app-candidate-needs-selection',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatCardModule,
        MatIconModule,
        MatChipsModule,
    ],
    templateUrl: './candidate-needs-selection.component.html',
})
export class CandidateNeedsSelectionComponent implements OnInit {
    programData: ProgramData = {
        title: 'Program of financing access',
        description:
            'Indicate the material and financial resources required for your project',
        imprints: [],
    };

    selectedImprintIndex = 0;
    selectedImprint: ModernizationImprint | null = null;
    showHowItWorks = true;

    constructor() {}

    ngOnInit(): void {
        this.loadMockData().subscribe((data) => {
            this.programData = data;
            this.updateImprintStatuses();
            this.selectedImprint =
                this.programData.imprints[this.selectedImprintIndex];
        });
    }

    // Mock API simulation
    private loadMockData(): Observable<ProgramData> {
        const mockData: ProgramData = {
            title: 'Program of financing access',
            description:
                'Indicate the material and financial resources required for your project',
            imprints: [
                {
                    id: '1',
                    name: 'Modernization Imprint',
                    status: 'current',
                    dimensions: [
                        {
                            id: 'dim1',
                            name: 'Dimension 1',
                            variables: [
                                {
                                    id: 'var1',
                                    name: 'Internet site',
                                    status: 'added',
                                },
                                {
                                    id: 'var2',
                                    name: 'Internet site',
                                    status: 'not-added',
                                },
                                {
                                    id: 'var3',
                                    name: 'Internet site',
                                    status: 'no-choice',
                                },
                            ],
                        },
                        {
                            id: 'dim2',
                            name: 'Dimension 2',
                            variables: [
                                {
                                    id: 'var4',
                                    name: 'Equipment - hardware elements of the computer system',
                                    status: 'no-choice',
                                },
                            ],
                        },
                    ],
                },
                {
                    id: '2',
                    name: 'Modernization Imprint',
                    status: 'pending',
                    dimensions: [
                        {
                            id: 'dim3',
                            name: 'Dimension 1',
                            variables: [
                                {
                                    id: 'var5',
                                    name: 'Software Solutions',
                                    status: 'no-choice',
                                },
                                {
                                    id: 'var6',
                                    name: 'Cloud Infrastructure',
                                    status: 'no-choice',
                                },
                            ],
                        },
                    ],
                },
                {
                    id: '3',
                    name: 'Modernization Imprint',
                    status: 'pending',
                    dimensions: [
                        {
                            id: 'dim4',
                            name: 'Dimension 1',
                            variables: [
                                {
                                    id: 'var7',
                                    name: 'Security Systems',
                                    status: 'no-choice',
                                },
                                {
                                    id: 'var8',
                                    name: 'Data Management',
                                    status: 'no-choice',
                                },
                            ],
                        },
                    ],
                },
            ],
        };

        return of(mockData);
    }

    private updateImprintStatuses(): void {
        this.programData.imprints.forEach((imprint, index) => {
            if (index < this.selectedImprintIndex) {
                imprint.status = 'completed';
            } else if (index === this.selectedImprintIndex) {
                imprint.status = 'current';
            } else {
                imprint.status = 'pending';
            }
        });
    }

    selectImprint(index: number): void {
        this.selectedImprintIndex = index;
        this.updateImprintStatuses();
        this.selectedImprint = this.programData.imprints[index];
    }

    updateVariableStatus(
        variable: Variable,
        status: 'added' | 'not-added' | 'no-choice'
    ): void {
        variable.status = status;
    }

    getImprintCardClass(imprint: ModernizationImprint): string {
        const baseClasses =
            'cursor-pointer transition-all duration-200 hover:shadow-md';

        switch (imprint.status) {
            case 'current':
                return `${baseClasses} border-2 border-blue-500 bg-blue-50`;
            case 'completed':
                return `${baseClasses} border-2 border-green-500 bg-green-50`;
            case 'pending':
                return `${baseClasses} border-0 bg-white shadow-sm hover:bg-gray-50`;
            default:
                return `${baseClasses} border-0 bg-white shadow-sm`;
        }
    }

    getImprintIconClass(imprint: ModernizationImprint): string {
        return 'text-blue-500 bg-blue-100';
    }

    getImprintStatusIndicator(imprint: ModernizationImprint): string {
        switch (imprint.status) {
            case 'completed':
                return 'check';
            default:
                return '';
        }
    }

    getImprintStatusIndicatorClass(imprint: ModernizationImprint): string {
        switch (imprint.status) {
            case 'completed':
                return 'bg-green-500 text-white';
            default:
                return '';
        }
    }

    getVariableCardClass(variable: Variable): string {
        switch (variable.status) {
            case 'added':
                return 'bg-green-50 border-green-200';
            case 'not-added':
                return 'bg-red-50 border-red-200';
            case 'no-choice':
                return 'bg-gray-50 border-gray-200';
            default:
                return 'bg-white border-gray-200';
        }
    }

    getStatusIndicatorClass(status: string): string {
        switch (status) {
            case 'added':
                return 'bg-green-500';
            case 'not-added':
                return 'bg-red-500';
            case 'no-choice':
                return 'bg-gray-400';
            default:
                return 'bg-gray-400';
        }
    }

    getFirstButtonClass(variable: Variable): string {
        if (variable.status === 'added') {
            return 'border-gray-300 text-gray-700 bg-gray-100 hover:bg-gray-200';
        } else if (variable.status === 'not-added') {
            return 'border-red-500 text-white bg-red-500 hover:bg-red-600';
        } else {
            return 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50';
        }
    }

    getSecondButtonClass(variable: Variable): string {
        if (variable.status === 'added') {
            return 'text-white bg-blue-600 hover:bg-blue-700';
        } else if (variable.status === 'not-added') {
            return 'text-white bg-blue-400 hover:bg-blue-500';
        } else {
            return 'text-white bg-blue-600 hover:bg-blue-700';
        }
    }

    getFirstButtonText(variable: Variable): string {
        if (variable.status === 'added') {
            return 'Remove';
        } else if (variable.status === 'not-added') {
            return 'No need';
        } else {
            return 'No need';
        }
    }

    getSecondButtonText(variable: Variable): string {
        if (variable.status === 'added') {
            return 'Modify need';
        } else if (variable.status === 'not-added') {
            return 'Add need';
        } else {
            return 'Add need';
        }
    }

    getStatusText(status: string): string {
        switch (status) {
            case 'added':
                return 'Added';
            case 'not-added':
                return 'Not added';
            case 'no-choice':
                return 'No choice';
            default:
                return 'No choice';
        }
    }

    getStatusTextClass(status: string): string {
        switch (status) {
            case 'added':
                return 'text-green-700';
            case 'not-added':
                return 'text-red-700';
            case 'no-choice':
                return 'text-gray-500';
            default:
                return 'text-gray-500';
        }
    }

    closeHowItWorks(): void {
        this.showHowItWorks = false;
    }

    goBack(): void {
        console.log('Going back...');
    }

    previousStep(): void {
        if (this.selectedImprintIndex > 0) {
            this.selectImprint(this.selectedImprintIndex - 1);
        }
    }

    nextStep(): void {
        if (this.selectedImprintIndex < this.programData.imprints.length - 1) {
            this.selectImprint(this.selectedImprintIndex + 1);
        }
    }

    saveNeeds(): void {
        const selectedNeeds = this.programData.imprints.flatMap((imprint) =>
            imprint.dimensions.flatMap((dimension) =>
                dimension.variables.filter(
                    (variable) => variable.status === 'added'
                )
            )
        );

        console.log('Saving needs:', selectedNeeds);
    }
}
