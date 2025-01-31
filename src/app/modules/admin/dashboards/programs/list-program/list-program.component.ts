import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';
import { Program } from '../../../../../core/program/program.types';
import * as ProgramActions from '../../../../../state/programs/program.actions';
import { Router } from '@angular/router';

@Component({
  selector: 'app-list-program',
  standalone: true,
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule
  ],
  
  templateUrl: './list-program.component.html',
  styleUrls: ['./list-program.component.css']
})
export class ListProgramComponent implements OnInit {
  displayedColumns: string[] = ['logo', 'code', 'acronym', 'objective', 'coordinator', 'participants', 'status', 'action'];
  programs: Program[] = [
    {
      logo: 'assets/logos/unep-logo.png',
      code: 'CODE1234',
      acronym: 'PDLM',
      objective: 'Financing',
      coordinator: 'NGUESSONG Marie-Ange',
      participants: 200,
      status: 'Not Started'
    }
    // Vous pouvez ajouter d'autres programmes ici
  ];

  
  // Output pour la création d'un nouveau programme
  @Output() createProgram = new EventEmitter<void>();

  
  constructor(private store: Store, private router: Router) {}

  ngOnInit(): void {
    // Initialisations spécifiques à la vue liste
    this.initializeView();
  }

  // Méthode pour initialiser la vue
  private initializeView(): void {
    // Configuration spécifique à la vue liste
  }

  onCreateProgram(): void {
    this.router.navigate(['/dashboards/programs/list']);
  }

}
