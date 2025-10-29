import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

export interface ProgramCardData {
  _id?: string;
  id?: string;
  name: string;
  acronym: string;
  description?: string;
  logoProgram?: string;
  status: string;
  numberOfParticipants?: number;
  participantCount?: number;
  amount: number;
  totalAmountAllocated?: number;
  category?: string;
  endDate?: string;
  activitySector?: string;
}

export interface ProgramCardActions {
  showViewDetails?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  showApply?: boolean;
  filledViewDetails?: boolean;
  customActions?: Array<{
    label: string;
    icon: string;
    color: string;
    action: string;
  }>;
}

@Component({
  selector: 'app-program-card',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatTooltipModule],
  templateUrl: './program-card.component.html',
  styleUrls: ['./program-card.component.scss'],
})
export class ProgramCardComponent {
  @Input() program!: ProgramCardData;
  @Input() actions: ProgramCardActions = {
    showViewDetails: true,
    showEdit: true,
    showDelete: false,
    showApply: false,
  };
  @Input() showStatus: boolean = true;
  @Input() showDescription: boolean = true;
  @Input() showCategory: boolean = true;
  @Input() showParticipants: boolean = true;
  @Input() showFinancing: boolean = true;
  @Input() showEndDate: boolean = false;
  @Input() cardClass: string = '';

  @Output() viewDetails = new EventEmitter<string>();
  @Output() edit = new EventEmitter<string>();
  @Output() delete = new EventEmitter<string>();
  @Output() apply = new EventEmitter<string>();
  @Output() customAction = new EventEmitter<{ action: string; programId: string }>();

  // Status badge classes
  getStatusClasses(status: string): string {
    const baseClasses = 'px-3 py-1 rounded-full text-xs font-medium';
    switch (status) {
      case 'Open':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'Not open':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'Not Started':
        return `${baseClasses} bg-gray-100 text-gray-800`;
      case 'Identification of the beneficiaries':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  }

  // Format currency - simple utility method
  formatCurrency(amount: number): string {
    if (!amount || amount === 0) return '0 XAF';

    return (
      new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount) + ' XAF'
    );
  }

  // Format date - simple utility method
  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  // Get category background color
  getCategoryBgColor(category: string): string {
    switch (category?.toLowerCase()) {
      case 'financing':
        return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'training':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'support':
        return 'bg-purple-100 text-purple-800 border border-purple-200';
      case 'entrepreneurship':
        return 'bg-orange-100 text-orange-800 border border-orange-200';
      case 'innovation':
        return 'bg-pink-100 text-pink-800 border border-pink-200';
      case 'sustainability':
        return 'bg-teal-100 text-teal-800 border border-teal-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  }

  // Event handlers - just emit events, let parent handle the logic
  onViewDetails(): void {
    const programId = this.program._id || this.program.id;
    if (!programId) {
      return;
    }
    this.viewDetails.emit(programId);
  }

  onEdit(): void {
    const programId = this.program._id || this.program.id;
    if (!programId) {
      return;
    }
    this.edit.emit(programId);
  }

  onDelete(): void {
    const programId = this.program._id || this.program.id;
    if (!programId) {
      return;
    }
    this.delete.emit(programId);
  }

  onApply(): void {
    const programId = this.program._id || this.program.id;
    if (!programId) {
      return;
    }
    this.apply.emit(programId);
  }

  onCustomAction(action: string): void {
    const programId = this.program._id || this.program.id;
    if (!programId) {
      return;
    }
    this.customAction.emit({ action, programId });
  }
}
