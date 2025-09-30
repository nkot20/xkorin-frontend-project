import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@ngneat/transloco';
import { Subject } from 'rxjs';

// Interface for stakeholders data structure
interface StakeholderData {
  _id: string;
  role: string;
  status: string;
  isActive: boolean;
  displayName: string;
  permissions?: any;
  userOrganisation: {
    _id: string;
    function: string;
    role: string;
    status: string;
    organisation: {
      _id: string;
    };
    user: {
      _id: string;
      name: string;
      email: string;
      avatar: string;
      type: string;
      mobile?: string;
    };
  };
  activationDate: string;
  isExpired: boolean;
  isAccessValid: boolean;
}

interface StakeholdersResponse {
  total: number;
  stakeholders: StakeholderData[];
  byRole: {
    [role: string]: StakeholderData[];
  };
}

@Component({
  selector: 'app-stakeholders',
  standalone: true,
  imports: [MatIconModule, CommonModule, TranslocoModule],
  templateUrl: './stakeholders.component.html',
  styleUrls: ['./stakeholders.component.scss'],
})
export class StakeholdersComponent implements OnInit, OnDestroy {
  private _unsubscribeAll: Subject<any> = new Subject<any>();

  // Input for stakeholders data from parent component
  @Input() stakeholdersData: StakeholdersResponse | null = null;

  constructor() {}

  ngOnInit(): void {}

  // Methods for handling stakeholders data similar to create-program component
  getStakeholdersByRole(): any[] {
    if (!this.stakeholdersData?.byRole) return [];

    const groups: any[] = [];
    const roleOrder = ['coordinator', 'admin', 'evaluator', 'participant'];

    // Order by predefined roles
    roleOrder.forEach((role) => {
      if (this.stakeholdersData?.byRole[role]) {
        groups.push({
          role: role,
          stakeholders: this.stakeholdersData.byRole[role].map((stakeholder, index) => ({
            stakeholder: stakeholder,
            originalIndex: index,
          })),
        });
      }
    });

    // Add non-predefined roles at the end
    Object.keys(this.stakeholdersData.byRole).forEach((role) => {
      if (!roleOrder.includes(role)) {
        groups.push({
          role: role,
          stakeholders: this.stakeholdersData.byRole[role].map((stakeholder, index) => ({
            stakeholder: stakeholder,
            originalIndex: index,
          })),
        });
      }
    });

    return groups;
  }

  getInitials(fullName: string): string {
    if (!fullName) return '';
    const names = fullName.split(' ');
    if (names.length === 1) {
      return names[0].charAt(0).toUpperCase();
    }
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  }

  getRoleStyles(role: string): { bg: string; text: string } {
    switch (role.toLowerCase()) {
      case 'coordinator':
        return { bg: 'bg-blue-100', text: 'text-blue-800' };
      case 'admin':
        return { bg: 'bg-orange-100', text: 'text-orange-800' };
      case 'evaluator':
        return { bg: 'bg-green-100', text: 'text-green-800' };
      case 'participant':
        return { bg: 'bg-purple-100', text: 'text-purple-800' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-800' };
    }
  }

  getStakeholderName(stakeholder: StakeholderData): string {
    return stakeholder.userOrganisation?.user?.name || 'Name not available';
  }

  getStakeholderEmail(stakeholder: StakeholderData): string {
    return stakeholder.userOrganisation?.user?.email || 'Email not available';
  }

  getStakeholderCompany(stakeholder: StakeholderData): string {
    return stakeholder.userOrganisation?.organisation?._id || 'No company';
  }

  getStakeholderPhone(stakeholder: StakeholderData): string {
    return stakeholder.userOrganisation?.user?.mobile || '';
  }

  editStakeholder(type: string, index: number) {
    // TODO: Implement edit functionality
    console.log('Edit stakeholder:', type, index);
  }

  deleteStakeholder(type: string, index: number) {
    // TODO: Implement delete functionality
    console.log('Delete stakeholder:', type, index);
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }
}
