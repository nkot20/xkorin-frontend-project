// profile-section.component.ts
import {
    Component,
    ViewChild,
    ElementRef,
    OnInit,
    AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

// Interface definition
export interface Profile {
    title: string;
    image: string;
    description: string;
    type: 'green' | 'blue'; // For text color variation
}

// Profile data
const PROFILES: Profile[] = [
    {
        title: 'Business Owners',
        image: 'assets/images/business-owners.jpg',
        description:
            'Unlock actionable insights through sector-specific rankings and dashboards to elevate your business strategy.',
        type: 'green',
    },
    {
        title: 'BANKS',
        image: 'assets/images/banks.jpg',
        description:
            'Unlock actionable insights through sector-specific rankings and dashboards to elevate your business strategy.',
        type: 'blue',
    },
    {
        title: 'SME',
        image: 'assets/images/sme.jpg',
        description:
            'Unlock actionable insights through sector-specific rankings and dashboards to elevate your business strategy.',
        type: 'green',
    },
    {
        title: 'International Organizations',
        image: 'assets/images/international.jpg',
        description:
            'Unlock actionable insights through sector-specific rankings and dashboards to elevate your business strategy.',
        type: 'blue',
    },
    {
        title: 'International Organizations',
        image: 'assets/images/international.jpg',
        description:
            'Unlock actionable insights through sector-specific rankings and dashboards to elevate your business strategy.',
        type: 'blue',
    },
    {
        title: 'International Organizations',
        image: 'assets/images/international.jpg',
        description:
            'Unlock actionable insights through sector-specific rankings and dashboards to elevate your business strategy.',
        type: 'blue',
    },
];

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, MatButtonModule, MatIconModule],
    templateUrl: './profile.component.html',
    styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit, AfterViewInit {
    @ViewChild('cardsContainer') cardsContainer!: ElementRef;

    profiles: Profile[] = PROFILES;
    showLeftButton = false;
    showRightButton = true;

    ngOnInit(): void {}

    ngAfterViewInit(): void {
        setTimeout(() => {
            this.checkScrollButtons();
        });
    }

    onScroll(): void {
        this.checkScrollButtons();
    }

    private checkScrollButtons(): void {
        if (this.cardsContainer) {
            const element = this.cardsContainer.nativeElement;
            this.showLeftButton = element.scrollLeft > 0;
            this.showRightButton =
                element.scrollLeft <
                element.scrollWidth - element.clientWidth - 10;
        }
    }

    scrollLeft(): void {
        const container = this.cardsContainer.nativeElement;
        const cardElement = container.querySelector('[class*="flex-none"]');
        if (cardElement) {
            const scrollAmount = cardElement.offsetWidth + 24; // width + gap
            container.scrollBy({
                left: -scrollAmount,
                behavior: 'smooth',
            });
            setTimeout(() => this.checkScrollButtons(), 500);
        }
    }

    scrollRight(): void {
        const container = this.cardsContainer.nativeElement;
        const cardElement = container.querySelector('[class*="flex-none"]');
        if (cardElement) {
            const scrollAmount = cardElement.offsetWidth + 24; // width + gap
            container.scrollBy({
                left: scrollAmount,
                behavior: 'smooth',
            });
            setTimeout(() => this.checkScrollButtons(), 500);
        }
    }
}
