import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

interface ServiceItem {
    title: string;
    description: string;
}

interface Service {
    icon: string;
    title: string;
    items: ServiceItem[];
}

@Component({
    selector: 'app-services',
    standalone: true,
    imports: [CommonModule, MatCardModule, MatIconModule],
    templateUrl: './services.component.html',
    styleUrls: ['./services.component.scss'],
})
export class ServicesComponent {
    @Input() className = '';

    servicesData: Service[] = [
        {
            icon: 'bar_chart',
            title: 'Positionning in the ecosystem',
            items: [
                {
                    title: 'SME Online Audit',
                    description:
                        'Assess the health of your small or medium-sized business with an in-depth online audit tailored to your operations.',
                },
                {
                    title: 'SWOT Analysis',
                    description:
                        'Discover your strengths, weaknesses, opportunities, and threats through a detailed NOMBAKELE SWOT analysis.',
                },
                {
                    title: 'Risk Assessment',
                    description:
                        "Identify potential risks and develop mitigation strategies to safeguard your organization's future.",
                },
            ],
        },
        {
            icon: 'database',
            title: 'Strategize resources acquisitions',
            items: [
                {
                    title: 'Access to Financiers',
                    description:
                        'Easily connect with trusted financiers to secure the funding your organization needs to grow and succeed.',
                },
                {
                    title: 'Gain Subsidy Support',
                    description:
                        'Identify and access subsidy programs tailored to your specific needs and goals for sustainable development.',
                },
                {
                    title: 'Connection to The Mercato',
                    description:
                        'Leverage the Mercato platform to access cutting-edge innovations and collaborate with global market leaders.',
                },
            ],
        },
        {
            icon: 'trending_up',
            title: 'Boost growth potential',
            items: [
                {
                    title: 'Financial Path',
                    description:
                        'Map out your financial journey with expert guidance to achieve long-term stability and growth',
                },
                {
                    title: "Customers' Acquisition Booster",
                    description:
                        'Attract and retain more customers with strategies designed to boost your acquisition rates.',
                },
                {
                    title: 'Tracking of Programs Impact',
                    description:
                        'Monitor the effectiveness and outcomes of your programs with real-time impact tracking tools',
                },
            ],
        },
    ];
}
