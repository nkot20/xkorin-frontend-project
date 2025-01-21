import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

// Interfaces for the pricing component
interface ProfileCategory {
    title: string;
    icon: string;
    items: string[];
    selected?: boolean;
}

interface PricingFeature {
    type: string;
    description: string;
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

@Component({
    selector: 'app-pricing',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonToggleModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
    ],
    templateUrl: './pricing.component.html',
    styleUrls: ['./pricing.component.scss'],
})
export class PricingComponent {
    // Profile categories data
    profileCategories: ProfileCategory[] = [
        {
            title: 'RESOURCES PROVIDER',
            icon: 'language',
            items: ['Government bodies', "SME's SUPPLIERS", 'NGOs', 'Banks'],
            selected: true,
        },
        {
            title: 'PARTNER',
            icon: 'handshake',
            items: ['Investisors', 'Big compagny', 'NGOs'],
        },
        {
            title: 'PROJECT OWNER',
            icon: 'assignment',
            items: ['SME', 'Startup', 'Employees', 'Communities'],
        },
        {
            title: 'BUSINESS EXPERT',
            icon: 'business',
            items: ['Shareholder', 'International Organization'],
        },
    ];

    // Pricing plans data
    pricingPlans: PricingPlan[] = [
        {
            name: 'Free',
            description:
                'Perfect for NGOs and governments seeking data-driven insights and control.',
            price: 'FCFA PRICE',
            billingPeriod: 'billed monthly',
            features: [
                {
                    type: 'Government bodies',
                    description: 'Mapping of program subsidies and support.',
                },
                { type: 'NGOs', description: 'Mapping of vulnerabilities.' },
                {
                    type: 'Banks',
                    description: 'Access to 1 entrepreneurial opportunity.',
                },
                {
                    type: 'SME Suppliers',
                    description: 'Connection to 1 financial vehicle provider.',
                },
            ],
            buttonText: 'Star free',
        },
        {
            name: 'Premium',
            description:
                'Perfect for NGOs and governments seeking data-driven insights and control.',
            price: 'FCFA PRICE',
            billingPeriod: 'billed monthly',
            features: [
                {
                    type: 'Government bodies',
                    description: 'Tracking of Programs Impact.',
                },
                {
                    type: 'NGOs',
                    description: 'Program Impact for Beneficiaries.',
                },
                {
                    type: 'Banks',
                    description: "Customers' Acquisition Booster.",
                },
                {
                    type: 'SME Suppliers',
                    description: 'Financial Vehicles Match-Making.',
                },
            ],
            buttonText: 'Star a free 14 days trial',
            isPopular: true,
        },
    ];

    selectedBillingPeriod: 'Year' | 'Month' = 'Year';

    // Method to handle billing period change
    onBillingPeriodChange(period: 'Year' | 'Month'): void {
        this.selectedBillingPeriod = period;
    }

    // Method to handle profile category selection
    selectCategory(category: ProfileCategory): void {
        this.profileCategories.forEach((cat) => (cat.selected = false));
        category.selected = true;
    }
}
