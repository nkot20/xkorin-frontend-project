import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './stat-card.component.html',
})
export class StatCardComponent {
  @Input() icon: string;
  @Input() iconColor: string = 'text-gray-600'; // Default color
  @Input() bgColor: string = 'bg-gray-100'; // Default color
  @Input() title: string;
  @Input() subtitle: string;
  @Input() value: string | number;
  // we will use <ng-content> for other description
}
