import {
    Component,
    OnInit,
    HostListener,
    ViewChild,
    ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';

interface ImprintCard {
    icon: string;
    title: string;
    image: string;
    evidence: string;
    description: string;
    backContent: {
        title: string;
        description: string;
        stats?: { label: string; value: string }[];
    };
}

@Component({
    selector: 'app-imprints',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './imprints.component.html',
    styleUrls: ['./imprints.component.scss'],
})
export class ImprintsComponent implements OnInit {
    @ViewChild('cardsContainer') cardsContainer!: ElementRef;

    // Track scroll position and buttons visibility
    showLeftButton = false;
    showRightButton = true;

    // Array of imprint cards data
    imprints: ImprintCard[] = [
        {
            icon: 'assets/images/site/icons/vulnerability-icon.svg',
            title: 'Vulnerability Imprint',
            image: 'assets/images/site/images/vulnerability.jpg',
            evidence: ' Identifies internal and external risks',
            description: 'Evaluate and improve resilience.',
            backContent: {
                title: 'Risk Assessment Framework',
                description:
                    'Our comprehensive vulnerability assessment helps you identify and address potential risks before they become problems.',
                stats: [
                    { label: 'Risk Coverage', value: '95%' },
                    { label: 'Success Rate', value: '89%' },
                    { label: 'Implementation Time', value: '2-4 weeks' },
                ],
            },
        },
        {
            icon: 'assets/images/site/icons/training-icon.svg',
            title: 'Training Imprint',
            image: 'assets/images/site/images/training.jpg',
            evidence: 'Analyzes the skills and capabilities of the teams',
            description:
                'Promote ups killing to support organizational growth.',
            backContent: {
                title: 'Skill Development Program',
                description:
                    'Custom-tailored training programs designed to enhance team capabilities and drive organizational success.',
                stats: [
                    { label: 'Skill Improvement', value: '78%' },
                    { label: 'Team Satisfaction', value: '92%' },
                    { label: 'ROI', value: '3.5x' },
                ],
            },
        },
        {
            icon: 'assets/images/site/icons/entrepreneurial-icon.svg',
            title: 'Entrepreneurial Imprint',
            image: 'assets/images/site/images/entrepreneurial.jpg',
            evidence:
                'Measures behavioral skills and capabilities within the organization',
            description: 'Foster a strong entrepreneurial culture.',
            backContent: {
                title: 'Innovation Metrics',
                description:
                    "Track and boost your organization's innovative potential through our proven methodology.",
                stats: [
                    { label: 'Innovation Rate', value: '85%' },
                    { label: 'Market Impact', value: '67%' },
                    { label: 'Growth Rate', value: '2.8x' },
                ],
            },
        },
        {
            icon: 'assets/images/site/icons/modernization-icon.svg',
            title: 'Modernization Imprint',
            image: 'assets/images/site/images/modernization.jpg',
            evidence: "Evaluates the project's maturity level for financing",
            description: 'Optimizes organization and management systems.',
            backContent: {
                title: 'Digital Transformation',
                description:
                    'Accelerate your digital journey with our modernization framework and proven methodologies.',
                stats: [
                    { label: 'Tech Adoption', value: '91%' },
                    { label: 'Efficiency Gain', value: '45%' },
                    { label: 'Cost Reduction', value: '32%' },
                ],
            },
        },
        {
            icon: 'assets/images/site/icons/well-being-icon.svg',
            title: 'Well Being Imprint',
            image: 'assets/images/site/images/well-being.jpg',
            evidence: 'Measures the project promoter’s satisfaction',
            description:
                'Organizational health and productivity, targeting all stakeholders.',
            backContent: {
                title: 'Digital Transformation',
                description:
                    'Accelerate your digital journey with our modernization framework and proven methodologies.',
                stats: [
                    { label: 'Tech Adoption', value: '91%' },
                    { label: 'Efficiency Gain', value: '45%' },
                    { label: 'Cost Reduction', value: '32%' },
                ],
            },
        },
    ];
    constructor() {}

    ngOnInit(): void {
        this.checkScrollButtons();
    }

    // Scroll handler
    onScroll(): void {
        this.checkScrollButtons();
    }

    // Check if scroll buttons should be shown
    private checkScrollButtons(): void {
        const element = this.cardsContainer.nativeElement;
        this.showLeftButton = element.scrollLeft > 0;
        this.showRightButton =
            element.scrollLeft < element.scrollWidth - element.clientWidth;
    }

    // Scroll left
    scrollLeft(): void {
        const container = this.cardsContainer.nativeElement;
        const cardWidth = container.querySelector('.card').offsetWidth;
        const scrollAmount = cardWidth + 24; // card width + gap
        container.scrollBy({
            left: -scrollAmount,
            behavior: 'smooth',
        });
    }

    // Scroll right
    scrollRight(): void {
        const container = this.cardsContainer.nativeElement;
        const cardWidth = container.querySelector('.card').offsetWidth;
        const scrollAmount = cardWidth + 24; // card width + gap
        container.scrollBy({
            left: scrollAmount,
            behavior: 'smooth',
        });
    }
}
