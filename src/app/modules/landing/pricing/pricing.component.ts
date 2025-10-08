import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';

interface ProfileCategory {
    id: string;
    title: string;
    icon: string;
    items: string[];
    selected?: boolean;
}

interface PricingDetails {
    monthlyPrice: number;
    yearlyPrice: number;
    features: {
        type: string;
        description: string;
    }[];
}

interface PricingPlan {
    name: string;
    description: string;
    price: string;
    billingPeriod: string;
    features: PricingFeature[];
    buttonText: string;
    isPopular?: boolean;
}

interface PricingFeature {
    type: string;
    description: string;
}

@Component({
    selector: 'app-pricing',
    standalone: true,
    imports: [CommonModule, MatButtonToggleModule, MatIconModule],
    templateUrl: './pricing.component.html',
})
export class PricingComponent {
    selectedBillingPeriod: 'Year' | 'Month' = 'Year';

    profileCategories: ProfileCategory[] = [
        {
            id: 'resources_provider',
            title: 'RESOURCES PROVIDER',
            icon: 'language',
            items: ['Government bodies', "SME's SUPPLIERS", 'NGOs', 'Banks'],
            selected: true,
        },
        {
            id: 'partner',
            title: 'PARTNER',
            icon: 'handshake',
            items: ['Investisors', 'Big compagny', 'NGOs'],
        },
        {
            id: 'project_owner',
            title: 'PROJECT OWNER',
            icon: 'assignment',
            items: ['SME', 'Startup', 'Employees', 'Communities'],
        },
        {
            id: 'business_expert',
            title: 'BUSINESS EXPERT',
            icon: 'business',
            items: ['Shareholder', 'International Organization'],
        },
    ];

    pricingDetails: { [key: string]: PricingDetails } = {
        resources_provider: {
            monthlyPrice: 50000,
            yearlyPrice: 540000,
            features: [
                {
                    type: 'Government bodies',
                    description: 'Mapping of program subsidies and support',
                },
                {
                    type: 'NGOs',
                    description: 'Mapping of vulnerabilities',
                },
                {
                    type: 'Banks',
                    description: 'Access to 1 entrepreneurial opportunity',
                },
                {
                    type: "SME's SUPPLIERS",
                    description: 'Connection to 1 financial vehicle provider',
                },
            ],
        },
        partner: {
            monthlyPrice: 75000,
            yearlyPrice: 810000,
            features: [
                {
                    type: 'Investisors',
                    description: 'Investment opportunities tracking',
                },
                {
                    type: 'Big compagny',
                    description: 'Business ecosystem analysis',
                },
                {
                    type: 'NGOs',
                    description: 'Impact measurement tools',
                },
            ],
        },
        project_owner: {
            monthlyPrice: 35000,
            yearlyPrice: 378000,
            features: [
                {
                    type: 'SME',
                    description: 'Business development tools',
                },
                {
                    type: 'Startup',
                    description: 'Innovation support services',
                },
                {
                    type: 'Employees',
                    description: 'Skills development tracking',
                },
            ],
        },
        business_expert: {
            monthlyPrice: 100000,
            yearlyPrice: 1080000,
            features: [
                {
                    type: 'Shareholder',
                    description: 'Investment portfolio management',
                },
                {
                    type: 'International Organization',
                    description: 'Global market analysis',
                },
            ],
        },
    };

    get selectedProfile(): ProfileCategory {
        return (
            this.profileCategories.find((cat) => cat.selected) ||
            this.profileCategories[0]
        );
    }

    get currentPricingDetails(): PricingDetails {
        return this.pricingDetails[this.selectedProfile.id];
    }

    get pricingPlans(): PricingPlan[] {
        const details = this.currentPricingDetails;
        const price =
            this.selectedBillingPeriod === 'Month'
                ? details.monthlyPrice
                : details.yearlyPrice;

        return [
            {
                name: 'Free',
                description: `Perfect for ${this.selectedProfile.items.join(
                    ', '
                )} seeking basic features.`,
                price: 'Free',
                billingPeriod: `billed ${this.selectedBillingPeriod.toLowerCase()}ly`,
                features: details.features.map((f) => ({
                    ...f,
                    description: `Basic ${f.description.toLowerCase()}`,
                })),
                buttonText: 'Start free',
            },
            {
                name: 'Premium',
                description: `Perfect for ${this.selectedProfile.items.join(
                    ', '
                )} seeking advanced features.`,
                price: `${price.toLocaleString()} FCFA`,
                billingPeriod: `billed ${this.selectedBillingPeriod.toLowerCase()}ly`,
                features: details.features.map((f) => ({
                    ...f,
                    description: `Advanced ${f.description.toLowerCase()}`,
                })),
                buttonText: 'Start a free 14 days trial',
                isPopular: true,
            },
        ];
    }

    selectCategory(category: ProfileCategory): void {
        this.profileCategories.forEach((cat) => (cat.selected = false));
        category.selected = true;
    }

    onBillingPeriodChange(period: 'Year' | 'Month'): void {
        this.selectedBillingPeriod = period;
    }
}
