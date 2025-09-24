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
  @Input() iconSize: string = 'text-4xl'; // Default icon size
  @Input() iconContainerSize: string = 'w-12 h-12'; // Default container size
  @Input() title: string;
  @Input() titleClass: string = 'text-base'; // Default title class
  @Input() subtitle: string;
  @Input() value: string | number;
  // we will use <ng-content> for other description
}
