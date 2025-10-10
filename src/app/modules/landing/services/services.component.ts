import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

interface ServiceFeature {
  name: string;
}

interface Service {
  icon: string;
  category: string;
  title: string;
  description: string;
  features: ServiceFeature[];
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
      icon: 'list_alt',
      category: 'Program management',
      title: 'Open program lists',
      description: 'Publish opportunities and receive structured applications.',
      features: [
        { name: 'Eligibility templates' },
        { name: 'Timelines & milestones' },
        { name: 'One-click apply' },
      ],
    },
    {
      icon: 'assessment',
      category: 'Evaluation service',
      title: 'Evaluation & scoring',
      description: 'Transparent scoring workflows for juries and reviewers.',
      features: [
        { name: 'Weighted criteria' },
        { name: 'Conflict-of-interest flags' },
        { name: 'Audit trails' },
      ],
    },
    {
      icon: 'dashboard',
      category: 'Analytics service',
      title: 'Impact dashboards',
      description: 'Real-time KPIs, geo-coverage, SDG/Agenda 2063 alignment.',
      features: [
        { name: 'Gender disaggregation' },
        { name: 'LNOB tracking' },
        { name: 'Auto-reports (PDF/Word/PPT)' },
      ],
    },
  ];
}
