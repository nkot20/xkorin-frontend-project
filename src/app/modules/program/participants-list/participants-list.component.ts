import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Participant {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  promoter: string;
  status: string;
}

@Component({
  selector: 'app-participants-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './participants-list.component.html',
  styleUrls: ['./participants-list.component.scss']
})
export class ParticipantsListComponent implements OnInit  {
  participants: Participant[] = [];
  isAddParticipantModalOpen = false;
  isImportListModalOpen = false;
  searchTerm = '';
  statusFilter = '';
  currentPage = 1;
  totalParticipants = 0;

  ngOnInit() {
    // Simuler le chargement des données
    // Dans un cas réel, vous feriez un appel API ici
    this.loadParticipants();
  }

  loadParticipants() {
    // Simuler des données pour la démonstration
    // Remplacer par votre appel API réel
    this.totalParticipants = 280;
    
    // Si vous avez des données, remplissez le tableau
    // Sinon, laissez-le vide pour afficher l'état vide
    this.participants = [
      {
        id: 1,
        name: 'NGUESSONG Dora',
        email: 'Dora@Gmail.Com',
        phone: '+237 690887665',
        company: 'M For M Overalss',
        promoter: 'Mathias MONDO',
        status: 'Active'
      },
      {
        id: 2,
        name: 'NGUESSONG Dora',
        email: 'Dora@Gmail.Com',
        phone: '+237 690887665',
        company: 'M For M Overalss',
        promoter: 'Mathias MONDO',
        status: 'Active'
      },
      {
        id: 3,
        name: 'NGUESSONG Dora',
        email: 'Dora@Gmail.Com',
        phone: '+237 690887665',
        company: 'M For M Overalss',
        promoter: 'Mathias MONDO',
        status: 'Active'
      },
      {
        id: 4,
        name: 'NGUESSONG Dora',
        email: 'Dora@Gmail.Com',
        phone: '+237 690887665',
        company: 'M For M Overalss',
        promoter: 'Mathias MONDO',
        status: 'Active'
      },
      {
        id: 5,
        name: 'NGUESSONG Dora',
        email: 'Dora@Gmail.Com',
        phone: '+237 690887665',
        company: 'M For M Overalss',
        promoter: 'Mathias MONDO',
        status: 'Active'
      }
    ];
  }

  openAddParticipantModal() {
    this.isAddParticipantModalOpen = true;
  }

  closeAddParticipantModal() {
    this.isAddParticipantModalOpen = false;
  }

  openImportListModal() {
    this.isImportListModalOpen = true;
  }

  closeImportListModal() {
    this.isImportListModalOpen = false;
  }

  viewParticipant(id: number) {
    console.log('View participant', id);
  }

  editParticipant(id: number) {
    console.log('Edit participant', id);
  }

  deleteParticipant(id: number) {
    console.log('Delete participant', id);
  }

  submitNewParticipant(participant: any) {
    // Ajouter le participant et fermer le modal
    console.log('New participant', participant);
    this.closeAddParticipantModal();
    this.loadParticipants(); // Recharger la liste
  }

  submitImportedList(file: File) {
    // Traiter le fichier importé et fermer le modal
    console.log('Imported file', file);
    this.closeImportListModal();
    this.loadParticipants(); // Recharger la liste
  }

  goToPage(page: number) {
    this.currentPage = page;
    this.loadParticipants();
  }

}
