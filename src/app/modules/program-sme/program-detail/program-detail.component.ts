import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';

interface ProgramDetail {
    id: number;
    title: string;
    type: string;
    ministry: string;
    description: string;
    generalObjective: string;
    specificObjectives: string[];
    sectors: string[];
    maxParticipants: number;
    financing: number;
    deadline: string;
    status: string;
    openingDate: string;
    closingDate: string;
    duration: string;
    managers: {
        coordinator: string;
        projectManager: string;
    };
    eligibilityCriteria: string[];
    evaluationCriteria: string[];
    phases: {
        number: number;
        title: string;
        status: 'Current Phase' | 'Locked';
        steps: {
            title: string;
            description: string;
            status: string;
        }[];
    }[];
}

@Component({
    selector: 'app-program-detail',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatButtonModule, RouterModule],
    templateUrl: './program-detail.component.html',
    styleUrls: ['./program-detail.component.scss'],
})
export class ProgramDetailComponent implements OnInit {
    program: ProgramDetail = {
        id: 1,
        title: 'PROGRAM OF FINANCING ACESS',
        type: 'PFA',
        ministry: 'Ministry Of Economy And Finance',
        description:
            'The Innovation Support Initiative (ISI) is a program designed to provide financial and technical support to innovative startups and SMEs in their early stages of development. The program aims to stimulate the entrepreneurial ecosystem by providing essential resources to promising companies that have the potential to generate sustainable economic growth.',
        generalObjective:
            'Supporting SMEs in their digital transition to improve their productivity, resilience and environmental impact.',
        specificObjectives: [
            'Promote the adoption of digital tools adapted to the specific needs of SMEs',
            'Promote the adoption of digital tools adapted to the specific needs of SMEs',
            'Promote the adoption of digital tools adapted to the specific needs of SMEs',
            'Promote the adoption of digital tools adapted to the specific needs of SMEs',
            'Promote the adoption of digital tools adapted to the specific needs of SMEs',
        ],
        sectors: ['Technology', 'Agriculture', 'Business', 'Health'],
        maxParticipants: 200,
        financing: 3000000000,
        deadline: 'April 30, 2025',
        status: 'Open For Applications',
        openingDate: 'March 12, 2025',
        closingDate: 'April 30, 2025',
        duration: '11 Months',
        managers: {
            coordinator: 'M. MBIMO André',
            projectManager: 'Ing NGUESSONG',
        },
        eligibilityCriteria: [
            'Location: The business must be based and operating in Cameroon.',
            'Business Age: The SME must have been in existence for at least X years.',
            'Number of Employees: The company must have between X and Y employees at the time of application.',
            "Annual Revenue: The company's annual turnover must not exceed X FCFA or must be between X and Y FCFA.",
            "Commitment: The SME must agree to comply with the program's conditions, including reporting and follow-up obligations.",
            "Commitment: The SME must agree to comply with the program's conditions, including reporting and follow-up obligations.",
            "Commitment: The SME must agree to comply with the program's conditions, including reporting and follow-up obligations.",
            "Commitment: The SME must agree to comply with the program's conditions, including reporting and follow-up obligations.",
            "Commitment: The SME must agree to comply with the program's conditions, including reporting and follow-up obligations.",
            "Commitment: The SME must agree to comply with the program's conditions, including reporting and follow-up obligations.",
            "Commitment: The SME must agree to comply with the program's conditions, including reporting and follow-up obligations.",
        ],
        evaluationCriteria: [
            'Quality of the Business Plan',
            'Innovation Capability',
            'Economic Viability of the Project',
            'Skills and Experience of the Team',
            'Target Market and Demand Analysis',
            'Economic and Social Impact',
            'Production and Implementation Capacity',
            'Marketing and Distribution Strategy',
            'Sustainability and Environmental Impact',
            'Risk Management',
        ],
        phases: [
            {
                number: 1,
                title: 'Identification of Beneficiary',
                status: 'Current Phase',
                steps: [
                    {
                        title: 'STEP 1 : APPLICATION',
                        description:
                            "for this sub-phase, you must complete a form to apply for the program. you will be approved for this step if you meet the program's criteria.",
                        status: 'No Start',
                    },
                    {
                        title: 'STEP 2 : PRESELECTION',
                        description:
                            'for this sub-phase, you will need to complete an assessment to obtain your inclusive trust index or submit it if it already exists. you will have the option to renew it or submit it as is. you will validate this step based on the value of your index.',
                        status: 'Locked',
                    },
                    {
                        title: 'STEP 2 : SELECTION',
                        description:
                            'for this sub-phase, you will need to enter your requirements into the application and appear before a physical panel. the panel will decide whether or not you pass this step and will provide the information in the application.',
                        status: 'Locked',
                    },
                ],
            },
            {
                number: 2,
                title: 'Prefinancing',
                status: 'Locked',
                steps: [],
            },
            {
                number: 3,
                title: 'Financing',
                status: 'Locked',
                steps: [],
            },
            {
                number: 4,
                title: 'Equipment',
                status: 'Locked',
                steps: [],
            },
        ],
    };

    activeTab = 0;

    constructor(private router: Router, private route: ActivatedRoute) {}

    ngOnInit(): void {
        // Récupérer l'ID du programme depuis l'URL
        this.route.params.subscribe((params) => {
            const programId = params['id'];
            // Dans un cas réel, vous devriez charger les détails du programme depuis un service
            console.log('Programme ID:', programId);
        });
    }

    goBack(): void {
        this.router.navigate(['/program/list']);
    }

    applyNow(): void {
        // Implémenter la logique pour postuler
        console.log('Postuler au programme');
    }
}
