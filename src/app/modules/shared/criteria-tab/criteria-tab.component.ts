import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@ngneat/transloco';
import { CriteriaTabData } from './criteria-tab.types';

@Component({
  selector: 'app-criteria-tab',
  standalone: true,
  imports: [CommonModule, MatIconModule, TranslocoModule],
  templateUrl: './criteria-tab.component.html',
  styleUrls: ['./criteria-tab.component.scss'],
})
export class CriteriaTabComponent {
  @Input() data: CriteriaTabData | null = null;
}
