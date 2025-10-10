import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

interface PricingPlan {
  name: string;
  subtitle: string;
  features: string[];
  buttonText: string;
  buttonClass: string;
}

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './pricing.component.html',
})
export class PricingComponent {
  pricingPlans: PricingPlan[] = [
    {
      name: 'Freemium',
      subtitle: 'Start at no cost',
      features: ['1 program', '500 applicants', 'Core dashboards'],
      buttonText: 'Create free account',
      buttonClass: 'bg-xkorin-green hover:bg-xkorin-green/90 text-white',
    },
    {
      name: 'Pro',
      subtitle: 'For teams',
      features: ['10 programs', 'Advanced scoring', 'LNOB & Gender deep-dive'],
      buttonText: 'Request quote',
      buttonClass: 'bg-xkorin-green hover:bg-xkorin-green/90 text-white',
    },
    {
      name: 'Enterprise',
      subtitle: 'For institutions',
      features: ['Unlimited', 'SSO, API, SLA', 'Private cloud'],
      buttonText: 'Talk to sales',
      buttonClass: 'bg-xkorin-green hover:bg-xkorin-green/90 text-white',
    },
  ];
}
