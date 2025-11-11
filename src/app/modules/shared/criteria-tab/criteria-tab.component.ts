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

  /**
   * Get a human-readable description for validation rule types
   */
  getRuleDescription(ruleType: string): string {
    const descriptions: { [key: string]: string } = {
      LESS_THAN: 'Must be before',
      GREATER_THAN: 'Must be after',
      EQUALS: 'Must be exactly',
      IN_LIST: 'Must be one of',
      NOT_EQUALS: 'Must not be',
      CONTAINS: 'Must contain',
      NOT_CONTAINS: 'Must not contain',
      REGEX: 'Must match pattern',
      MIN_LENGTH: 'Minimum length',
      MAX_LENGTH: 'Maximum length',
      MIN_VALUE: 'Minimum value',
      MAX_VALUE: 'Maximum value',
      REQUIRED: 'Required field',
      EMAIL: 'Valid email address',
      PHONE: 'Valid phone number',
      URL: 'Valid URL',
      DATE: 'Valid date',
      NUMBER: 'Valid number',
      BOOLEAN: 'True or false',
    };

    return descriptions[ruleType] || ruleType.replace(/_/g, ' ').toLowerCase();
  }

  /**
   * Get a user-friendly description for validation rules with values
   */
  getFriendlyRuleDescription(ruleType: string, values: string[]): string {
    // 1. Convertir en tableau si ce n'est pas déjà un tableau et que ce n'est pas null/undefined
    let arrayValues: string[] = [];
    if (values) {
      if (Array.isArray(values)) {
        arrayValues = values.map((v) => String(v)); // Assurer que les éléments sont des strings
      } else {
        arrayValues = [String(values)]; // Convertir la valeur simple en tableau d'une seule string
      }
    }

    // 2. Utiliser le nouveau tableau
    if (arrayValues.length === 0) {
      return this.getRuleDescription(ruleType);
    }

    const valueText = arrayValues.length === 1 ? arrayValues[0] : arrayValues.join(', ');

    switch (ruleType) {
      case 'LESS_THAN':
        return `This date must be before ${valueText}`;
      case 'GREATER_THAN':
        return `This date must be after ${valueText}`;
      case 'EQUALS':
        return `This must be exactly: ${valueText}`;
      case 'IN_LIST':
        return `This must be one of: ${valueText}`;
      case 'NOT_EQUALS':
        return `This must not be: ${valueText}`;
      case 'CONTAINS':
        return `This must contain: ${valueText}`;
      case 'NOT_CONTAINS':
        return `This must not contain: ${valueText}`;
      case 'MIN_LENGTH':
        return `Minimum ${valueText} characters required`;
      case 'MAX_LENGTH':
        return `Maximum ${valueText} characters allowed`;
      case 'MIN_VALUE':
        return `Minimum value: ${valueText}`;
      case 'MAX_VALUE':
        return `Maximum value: ${valueText}`;
      case 'REQUIRED':
        return 'This information is required';
      case 'EMAIL':
        return 'Please provide a valid email address';
      case 'PHONE':
        return 'Please provide a valid phone number';
      case 'URL':
        return 'Please provide a valid website URL';
      case 'DATE':
        return 'Please provide a valid date';
      case 'NUMBER':
        return 'Please provide a valid number';
      case 'BOOLEAN':
        return 'Please select Yes or No';
      default:
        return `${this.getRuleDescription(ruleType)}: ${valueText}`;
    }
  }
}
