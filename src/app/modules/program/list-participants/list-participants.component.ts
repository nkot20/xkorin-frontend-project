import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProgramService } from 'app/core/program/program.service';
import { ParticipantService } from 'app/core/participant/participant.service';
import { ActivatedRoute } from '@angular/router';
import { Observable, Subject, takeUntil } from 'rxjs';
import { UploadParticipantsListComponent } from '../upload-participants-list/upload-participants-list.component';
import { AddParticipantComponent } from '../add-participant/add-participant.component';


interface ParticipantResponse {
  _id: string;
  email: string;
  tel: string;
  code: string;
  programId: string;
  usagerId: string | null;
  promoterName: string;
  companyName: string;
  status: string;
  invitationSentAt: string | null;
  registeredAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface Participant {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  promoter: string;
  status: string;
  code: string;
  checked?: boolean;
}

@Component({
  selector: 'app-list-participants',
  templateUrl: './list-participants.component.html',
  styleUrls: ['./list-participants.component.scss'],
  standalone: true,
  imports: [CommonModule, UploadParticipantsListComponent, AddParticipantComponent]
})
export class ListParticipantsComponent implements OnInit {
  showAddParticipantModal = false;
  showUploadParticipantsModal = false;

  programDetails: any;
  participants: Participant[] = [];
  filteredParticipants: Participant[] = [];
  totalParticipants: number = 0;
  currentPage: number = 1;
  itemsPerPage: number = 5;
  
  searchTerm: string = '';
  statusFilter: string = '';
  allChecked: boolean = false;
  isLoading: boolean = false;
  errorMessage: string = '';
  
  programId: any;
  private _unsubscribeAll: Subject<any> = new Subject<any>();

  constructor(
    private _programService: ProgramService,
    private _participantService: ParticipantService,
    private _route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    // Get ID on the URL
    this.programId = this._route.snapshot.paramMap.get('id');

    this._route.params.pipe(
      takeUntil(this._unsubscribeAll)
    ).subscribe(params => {
      if (params['programId']) {
        this.programId = params['programId'];
      }
      this.loadParticipants();
    });

    this._programService.getProgramDetails(this.programId).subscribe({
      next: (response) => {
        this.programDetails = response;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Error fetching program details:', err);
      }
    });
  }

  //For add participants
  openAddParticipantModal(): void {
    this.showAddParticipantModal = true;
  }
  closeAddParticipantModal(): void {
    this.showAddParticipantModal = false;
  }
  handleParticipantSubmit(participantData: any): void {
    const submissionData = {
      ...participantData,
      programId: this.programId
    };
  
    console.log('Submitting:', submissionData);
  
    this._participantService.createParticipantsOnProgram(submissionData).subscribe({
      next: (response) => {
        this.participants.push(response);
        this.closeAddParticipantModal();
      },
      error: (error) => {
        console.error('Error:', error);
      }
    });
  }

  //For upload List participants
  openUploadParticipantsModal(): void {
    this.showUploadParticipantsModal = true;
  }
  closeUploadParticipantsModal(): void {
    this.showUploadParticipantsModal = false;
  }
  handleUploadParticipantsSubmit(participantData: any): void {
    this.participants.push(participantData);// Ajoutez le nouveau participant à votre liste
    this.closeUploadParticipantsModal();// Fermez le modal
    console.log('Nouveau participant:', participantData);// Vous pourriez aussi faire un appel API ici pour sauvegarder les données
  }

  ngOnDestroy(): void {
    // Unsubscribe de tous les observables
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }
  
  loadParticipants(): void {
    this.isLoading = true;
    this._programService.getParticipantsByProgram(this.programId)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response: any) => {
          if (Array.isArray(response)) {
            this.participants = this.mapParticipantsData(response);
            this.filteredParticipants = [...this.participants];
            this.totalParticipants = this.participants.length;
          } else {
            this.errorMessage = 'Format de données invalide';
            this.participants = [];
            this.filteredParticipants = [];
            this.totalParticipants = 0;
          }
          this.isLoading = false;
        },
        error: (error) => {
          this.errorMessage = 'Erreur lors du chargement des participants';
          this.isLoading = false;
          this.participants = [];
          this.filteredParticipants = [];
          this.totalParticipants = 0;
        }
      });
  }

  mapParticipantsData(responseData: any[]): Participant[] {
    return responseData.map(item => ({
      id: item._id,
      name: item.email.split('@')[0],
      email: item.email,
      phone: item.phoneNumber || 'N/A',
      company: item.companyName || 'N/A',
      promoter: item.promoterName || 'N/A',
      status: this.mapStatus(item.status),
      code: item.code,
      checked: false
    }));
  }

  mapStatus(apiStatus: string): string {
    switch (apiStatus) {
      case 'invited': return 'Active';
      case 'pending': return 'Pending';
      case 'registered': return 'Active';
      case 'completed': return 'Completed';
      default: return 'Inactive';
    }
  }
  
  filterParticipants(): void {
    this.filteredParticipants = this.participants.filter(participant => {
      // Filter by search term
      const searchMatch = !this.searchTerm || 
        participant.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        participant.email.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        participant.company.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        participant.phone.includes(this.searchTerm) ||
        participant.promoter.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        participant.code.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      // Filter by status
      const statusMatch = !this.statusFilter || participant.status === this.statusFilter;
      
      return searchMatch && statusMatch;
    });
    
    this.totalParticipants = this.filteredParticipants.length;
  }
  
  onSearch(event: Event): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.filterParticipants();
  }
  
  onStatusChange(event: Event): void {
    this.statusFilter = (event.target as HTMLSelectElement).value;
    this.filterParticipants();
  }
  
  changePage(page: number): void {
    if (page < 1 || page > Math.ceil(this.filteredParticipants.length / this.itemsPerPage)) {
      return;
    }
    this.currentPage = page;
  }
  
  toggleAllChecks(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.allChecked = checked;
    this.filteredParticipants.forEach(p => p.checked = checked);
  }
  
  toggleParticipantCheck(id: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    const participant = this.filteredParticipants.find(p => p.id === id);
    if (participant) {
      participant.checked = checked;
    }
    
    // Update allChecked status
    this.allChecked = this.filteredParticipants.every(p => p.checked);
  }
  
  addParticipant(): void {
    // To be implemented - would open a form or navigate to add participant page
  }
  
  importList(): void {
    // To be implemented - would open import dialog
  }
  
  viewParticipant(id: string): void {
  }
  
  editParticipant(id: string): void {
  }
  
  deleteParticipant(id: string): void {
    // In a real application, you would call a service to delete the participant
    // and then refresh the list
  }
  
  navigateToTab(tabName: string): void {
    // This would typically navigate to a different component or update the view
  }

  refreshParticipants(): void {
    this.loadParticipants();
  }
}
