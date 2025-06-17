import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ModalAddJuryComponent } from '../../modal-add-jury/modal-add-jury.component';
import { JuryService } from '../../../../core/jury/jury.service';
import { takeUntil } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { JuryMember, JuryStatistics, JuryMembersResponse, CreateJuryMember, JuryFormData } from '../../../../core/jury/jury.types';

@Component({
  selector: 'app-stakeholders',
  standalone: true,
  imports: [
    MatIconModule,
    CommonModule,
    ModalAddJuryComponent
  ],
  templateUrl: './stakeholders.component.html',
  styleUrls: ['./stakeholders.component.scss']
})
export class StakeholdersComponent implements OnInit {
  private _unsubscribeAll: Subject<any> = new Subject<any>();
  showAddJuryModal = false;
  programId: string = '';
  
  juryMembers: JuryMember[] = [];
  juryStatistics: JuryStatistics | null = null;
  isLoading = false;
  error: string | null = null;

  projectManagers = [];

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
      next: (response: JuryMembersResponse) => {
        if (response.success) {
          this.juryMembers = response.data.juryMembers;
          this.juryStatistics = response.data.statistics;
        } else {
          this.error = response.message;
        }
        this.isLoading = false;
      },
      error: (error) => {
      
        this.error = response.message;
        this.isLoading = false;
      }
    });
  }

  addJuryMember() {
    this.showAddJuryModal = true;
  }

  onCloseAddJuryModal() {
    this.showAddJuryModal = false;
  }

  onSaveJuryMember(formData: JuryFormData): void {
    if (!this.programId) return;

    // Mapper les données du formulaire vers les rôles API
    const roles = this.mapJuryFunctionToRoles(formData.juryFunction);

    const newJuryMember: CreateJuryMember = {
      name: formData.name,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
      areaOfExpertise: formData.areaOfExpertise,
      companyName: formData.companyName,
      roles: roles,
      programId: this.programId
    };

    this.juryService.createJuryMember(this.programId, newJuryMember).subscribe({
      next: (response) => {
        
        this.loadJuryMembers();
        this.showAddJuryModal = false;
      },
      error: (error) => {
        
        this.error = 'Erreur lors de la création du membre du jury';
      }
    });
  }

  private mapJuryFunctionToRoles(juryFunction: string): string[] {
    switch (juryFunction) {
      case 'president':
        return ['PRESIDENT', 'EVALUATEUR'];
      case 'assessor':
        return ['EVALUATEUR'];
      case 'observer':
        return ['RAPPORTEUR', 'EVALUATEUR'];
      default:
        return ['EVALUATEUR'];
    }
  }

  // Fonctions utilitaires pour l'affichage
  getJuryMemberName(juryMember: JuryMember): string {
    return juryMember.juryId?.userId?.name || 'Undefined';
  }

  getJuryMemberEmail(juryMember: JuryMember): string {
    return juryMember.juryId?.userId?.email || 'Undefined';
  }

  getJuryMemberPhone(juryMember: JuryMember): string {
    return juryMember.juryId?.userId?.mobile_no || 'Undefined';
  }

  getJuryMemberExpertise(juryMember: JuryMember): string {
    return juryMember.juryId?.areaOfExpertise || 'Undefined';
  }

  getJuryMemberCompany(juryMember: JuryMember): string {
    return juryMember.juryId?.companyName || 'Undefined';
  }

  getPrimaryRole(juryMember: JuryMember): string {
    if (juryMember.roles.includes('PRESIDENT')) return 'PRESIDENT';
    if (juryMember.roles.includes('RAPPORTEUR')) return 'RAPPORTEUR';
    return 'EVALUATEUR';
  }

  getRoleDisplayName(role: string): string {
    switch (role) {
      case 'PRESIDENT': return 'PRESIDENT';
      case 'RAPPORTEUR': return 'RAPPORTEUR';
      case 'EVALUATEUR': return 'EVALUATEUR';
      default: return role;
    }
  }

  getRoleStyles(role: string): { bg: string; text: string } {
    switch (role) {
      case 'PRESIDENT':
        return { bg: '#E0E7FF', text: '#2563EB' };
      case 'RAPPORTEUR':
        return { bg: '#FEF3C7', text: '#D97706' };
      case 'EVALUATEUR':
        return { bg: '#E5E7EB', text: '#374151' };
      default:
        return { bg: '#E5E7EB', text: '#374151' };
    }
  }

  getInvitationStatus(juryMember: JuryMember): string {
    if (juryMember.invitationAccepted) return 'Accepted';
    if (juryMember.invitationSentAt) return 'Sent';
    return 'Non envoyée';
  }

  isInvitationExpired(juryMember: JuryMember): boolean {
    if (!juryMember.expirationDate) return false;
    return new Date(juryMember.expirationDate) < new Date();
  }

  addProjectManager() {}
  editStakeholder(type: string, index: number) {}
  deleteStakeholder(type: string, index: number) {}

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }
} 