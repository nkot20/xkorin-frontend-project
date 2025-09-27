import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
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
export class CriteriaTabComponent implements OnChanges {
  @Input() data: CriteriaTabData | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && this.data) {
      // If assessmentCriteria is still an object, extract the criteria array
      if (
        this.data.assessmentCriteria &&
        typeof this.data.assessmentCriteria === 'object' &&
        !Array.isArray(this.data.assessmentCriteria) &&
        'criteria' in this.data.assessmentCriteria
      ) {
        this.data.assessmentCriteria = (this.data.assessmentCriteria as any).criteria || [];
      }
    }
  }
}
