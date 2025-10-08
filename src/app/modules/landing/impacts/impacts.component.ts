// impacts.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';

// Impact Interface
interface Impact {
    id: string;
    title: string;
    description: string;
    features: string[];
    image: string;
    buttonText: string;
}

@Component({
    selector: 'app-impacts',
    standalone: true,
    imports: [CommonModule, MatTabsModule, MatIconModule],
    templateUrl: './impacts.component.html',
    styleUrls: ['./impacts.component.scss'],
})
export class ImpactsComponent {
    // Impacts Data
    impacts: Impact[] = [
        {
            id: 'governance',
            title: 'Governance Tool',
            description:
                'We empower organizations by providing advanced governance tools to foster collaboration, by optimize performance, and by precisely measure credibility.',
            features: [
                'Several variations of imprints',
                'Individual and group support',
            ],
            image: 'assets/images/governance-pyramid.png',
            buttonText: "'Let's Talk With Us'",
        },
        {
            id: 'decision-making',
            title: 'Decision-making Tool',
            description:
                'We enhance sustainable growth by providing data-driven tools, setting clear benchmarks, enabling effective profile management, facilitating periodic evaluations, and offering personalized support.',
            features: [
                'Several variations of imprints',
                'Individual and group support',
            ],
            image: 'assets/images/decision-matrix.png',
            buttonText: "'Let's Talk With Us'",
        },
        {
            id: 'integration',
            title: 'Integration Tool',
            description:
                'We foster synergy and collaboration with XKORIN by building trust through the credibility spiral, benchmarking against reference groups, supporting periodic evaluations, cohesive mindset.',
            features: [
                'Benchmark instrument in relation to a reference group',
                'Synergy tool',
            ],
            image: 'assets/images/integration-graph.png',
            buttonText: "'Let's Talk With Us'",
        },
    ];

    activeTabIndex = 0;

    onTabChange(index: number): void {
        this.activeTabIndex = index;
    }
}
