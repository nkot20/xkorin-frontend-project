import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ModalAddJuryComponent } from '../../modal-add-jury/modal-add-jury.component';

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
  
  showAddJuryModal = false;
  
  juryMembers = [
    {
      name: 'Dr Mayila KOUMA',
      role: "Jury's president",
      roleColor: '#2563EB',
      roleBg: '#E0E7FF',
      roleText: '#2563EB',
      expertise: 'Financial expert',
      email: 'kouma6mayila@gmail.com',
      avatar: '',
      type: 'jury',
      tag: 'Jury\'s president',
      tagColor: '#2563EB',
      tagBg: '#E0E7FF',
      tagText: '#2563EB',
    },
    {
      name: 'M Andre MOUSSONGOLI SAMBEKALA',
      role: 'Assessor',
      roleColor: '#6B7280',
      roleBg: '#E5E7EB',
      roleText: '#374151',
      expertise: 'Financial expert',
      email: 'kouma6mayila@gmail.com',
      avatar: '',
      type: 'jury',
      tag: 'Assessor',
      tagColor: '#6B7280',
      tagBg: '#E5E7EB',
      tagText: '#374151',
    }
  ];

  projectManagers = [];

  constructor() {}

  ngOnInit(): void {}

  
  addJuryMember() {
    this.showAddJuryModal = true;
  }

  onCloseAddJuryModal() {
    this.showAddJuryModal = false;
  }

  onSaveJuryMember(juryMember: any) {
    // Add the new jury member to the list
    this.juryMembers.push({
      name: juryMember.name,
      role: juryMember.role,
      roleColor: juryMember.tagText,
      roleBg: juryMember.tagBg,
      roleText: juryMember.tagText,
      expertise: juryMember.expertise || 'Expert',
      email: juryMember.email,
      avatar: '',
      type: 'jury',
      tag: juryMember.tag,
      tagColor: juryMember.tagText,
      tagBg: juryMember.tagBg,
      tagText: juryMember.tagText,
    });
    
    this.showAddJuryModal = false;
  }

  addProjectManager() {}
  editStakeholder(type: string, index: number) {}
  deleteStakeholder(type: string, index: number) {}
} 