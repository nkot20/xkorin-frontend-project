import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@ngneat/transloco';
import { ModalAddJuryComponent } from '../../modal-add-jury/modal-add-jury.component';
import { JuryService } from '../../../../core/jury/jury.service';
import { takeUntil } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { JuryMember, JuryStatistics, JuryMembersResponse, CreateJuryMember, JuryFormData, NewJuryMember, NewJuryMembersResponse } from '../../../../core/jury/jury.types';

@Component({
  selector: 'app-stakeholders',
  standalone: true,
  imports: [
    MatIconModule,
    CommonModule,
    TranslocoModule,
    ModalAddJuryComponent
  ],
  templateUrl: './stakeholders.component.html',
  styleUrls: ['./stakeholders.component.scss']
})
export class StakeholdersComponent implements OnInit, OnDestroy {
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  showAddJuryModal = false;
  programId: string = '';
  
  juryMembers: NewJuryMember[] = [];
  juryStatistics: JuryStatistics | null = null;
  isLoading = false;
  error: string | null = null;

  projectManagers: any[] = [];

  constructor(private juryService: JuryService, private _route: ActivatedRoute) {}

  ngOnInit(): void {
    // Get ID on the URL
    this.programId = this._route.snapshot.paramMap.get('_id');

    this._route.params.pipe(
      takeUntil(this._unsubscribeAll)
    ).subscribe(params => {
      
      if (params['programId']) {
        this.programId = params['programId'];
      }
    });
    this.loadJuryMembers();
  }

  loadJuryMembers(): void {
    if (!this.programId) return;
    
    this.isLoading = true;
    this.error = null;

    this.juryService.getJuryMembersByProgramId(this.programId).subscribe({
      next: (response: NewJuryMembersResponse) => {
        if (response.success) {
          this.juryMembers = response.data || [];
          this.juryStatistics = this.calculateJuryStatisticsFromNewStructure(this.juryMembers);
        } else {
          this.error = response.message;
          this.juryMembers = [];
          this.juryStatistics = this.calculateJuryStatisticsFromNewStructure([]);
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading jury members:', error);
        this.error = error.message || 'Une erreur est survenue lors du chargement des membres du jury';
        this.juryMembers = [];
        this.juryStatistics = this.calculateJuryStatisticsFromNewStructure([]);
        this.isLoading = false;
      }
    });
  }

  private calculateJuryStatistics(juryMembers: JuryMember[]): JuryStatistics {
    const totalMembers = juryMembers.length;
    const presidents = juryMembers.filter(member => member.roles?.includes('PRESIDENT')).length;
    const reporters = juryMembers.filter(member => member.roles?.includes('REPORTER')).length;
    const evaluators = juryMembers.filter(member => member.roles?.includes('EVALUATOR')).length;
    const validAccess = juryMembers.filter(member => 
      !member.expirationDate || new Date(member.expirationDate) >= new Date()
    ).length;
    const expiredAccess = totalMembers - validAccess;

    return {
      _id: null,
      totalMembers,
      presidents,
      reporters,
      evaluators,
      validAccess,
      expiredAccess
    };
  }

  private calculateJuryStatisticsFromNewStructure(juryMembers: NewJuryMember[]): JuryStatistics {
    const totalMembers = juryMembers.length;
    const presidents = juryMembers.filter(member => member.programAccess.roles?.includes('PRESIDENT')).length;
    const reporters = juryMembers.filter(member => member.programAccess.roles?.includes('REPORTER')).length;
    const evaluators = juryMembers.filter(member => member.programAccess.roles?.includes('EVALUATOR')).length;
    const validAccess = juryMembers.filter(member => 
      !member.programAccess.expirationDate || new Date(member.programAccess.expirationDate) >= new Date()
    ).length;
    const expiredAccess = totalMembers - validAccess;

    return {
      _id: null,
      totalMembers,
      presidents,
      reporters,
      evaluators,
      validAccess,
      expiredAccess
    };
  }

  addJuryMember() {
    this.showAddJuryModal = true;
  }

  onCloseAddJuryModal() {
    this.showAddJuryModal = false;
  }

  onSaveJuryMember(formData: JuryFormData): void {
    if (!this.programId) return;

    // Map the form data to the API roles
    const roles = this.mapJuryFunctionToRoles(formData.juryFunction);

    const newJuryMember = {
      name: formData.name,
      email: formData.email,
      mobile_no: formData.mobile_no,
      areaOfExpertise: formData.areaOfExpertise,
      companyName: formData.companyName,
      roles: roles
    };

    this.juryService.createJuryMember(this.programId, newJuryMember).subscribe({
      next: (response) => {
        
        this.loadJuryMembers();
        this.showAddJuryModal = false;
      },
      error: (error) => {
        
        this.error = 'Error creating jury member';
      }
    });
  }

  private mapJuryFunctionToRoles(juryFunction: string): string[] {
    switch (juryFunction) {
      case 'president':
        return ['PRESIDENT', 'EVALUATOR'];
      case 'assessor':
        return ['EVALUATOR'];
      case 'observer':
        return ['REPORTER', 'EVALUATOR'];
      default:
        return ['EVALUATOR'];
    }
  }

  // Utility functions for display
  getJuryMemberName(juryMember: NewJuryMember): string {
    return juryMember?.user?.name || 'Nom non défini';
  }

  getJuryMemberEmail(juryMember: NewJuryMember): string {
    return juryMember?.user?.email || 'Email non défini';
  }

  getJuryMemberPhone(juryMember: NewJuryMember): string {
    return juryMember?.user?.mobile || 'Téléphone non défini';
  }

  getJuryMemberExpertise(juryMember: NewJuryMember): string {
    return juryMember?.jury?.areaOfExpertise || 'Domaine d\'expertise non défini';
  }

  getJuryMemberCompany(juryMember: NewJuryMember): string {
    return juryMember?.jury?.companyName || 'Entreprise non définie';
  }

  getPrimaryRole(juryMember: NewJuryMember): string {
    if (!juryMember?.programAccess?.roles || !Array.isArray(juryMember.programAccess.roles)) {
      return 'EVALUATOR';
    }
    if (juryMember.programAccess.roles.includes('PRESIDENT')) return 'PRESIDENT';
    if (juryMember.programAccess.roles.includes('REPORTER')) return 'REPORTER';
    return 'EVALUATOR';
  }

  getRoleDisplayName(role: string): string {
    switch (role) {
      case 'PRESIDENT': return 'PRÉSIDENT';
      case 'REPORTER': return 'RAPPORTEUR';
      case 'EVALUATOR': return 'ÉVALUATEUR';
      default: return role || 'ÉVALUATEUR';
    }
  }

  getRoleStyles(role: string): { bg: string; text: string } {
    switch (role) {
      case 'PRESIDENT':
        return { bg: '#E0E7FF', text: '#2563EB' };
      case 'REPORTER':
        return { bg: '#FEF3C7', text: '#D97706' };
      case 'EVALUATOR':
        return { bg: '#E5E7EB', text: '#374151' };
      default:
        return { bg: '#E5E7EB', text: '#374151' };
    }
  }

  getInvitationStatus(juryMember: NewJuryMember): string {
    if (juryMember?.programAccess?.invitationAccepted) return 'Acceptée';
    if (juryMember?.programAccess?.invitationSentAt) return 'Envoyée';
    return 'Non envoyée';
  }

  isInvitationExpired(juryMember: NewJuryMember): boolean {
    if (!juryMember?.programAccess?.expirationDate) return false;
    return new Date(juryMember.programAccess.expirationDate) < new Date();
  }

  addProjectManager() {}
  editStakeholder(type: string, index: number) {}
  deleteStakeholder(type: string, index: number) {}

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }
} 