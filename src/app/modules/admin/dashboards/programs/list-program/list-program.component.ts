import { Component, Input, Output, EventEmitter, OnInit, ViewEncapsulation } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';
import { Program } from '../../../../../core/program/program.types';
import * as ProgramActions from '../../../../../state/programs/program.actions';
import * as ProgramSelectors from '../../../../../state/programs/program.selectors';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-list-program',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule
  ],
  
  template: `
    <div class="flex flex-col flex-auto min-w-0">
      <!-- Header -->
      <div class="bg-white dark:bg-gray-900 shadow">
        <div class="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between p-6">
          <div class="flex flex-col">
            <div class="flex items-center">
              <a class="text-gray-600 hover:text-gray-900" routerLink="/dashboard">Dashboard</a>
              <span class="mx-2 text-gray-400">/</span>
              <span class="text-gray-900">Programs list</span>
            </div>
          </div>
        </div>
      
        <!-- Filters -->
        <div class="flex flex-col md:flex-row p-6 gap-4">
          <div class="flex-1">
            <mat-form-field class="w-full">
              <input matInput placeholder="Search Programs..." [formControl]="searchControl">
              <mat-icon matPrefix class="mr-2">search</mat-icon>
            </mat-form-field>
          </div>
          
          <mat-form-field class="w-full md:w-48">
            <mat-select placeholder="All Objectives" [formControl]="objectiveControl">
              <mat-option value="all">All Objectives</mat-option>
              <mat-option value="financing">Financing</mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field class="w-full md:w-48">
            <mat-select placeholder="All Status" [formControl]="statusControl">
              <mat-option value="all">All Status</mat-option>
              <mat-option value="not_started">Not Started</mat-option>
            </mat-select>
          </mat-form-field>

          <button mat-flat-button color="primary" class="h-12" (click)="createProgram()">
            <mat-icon>add</mat-icon>
            Create program
          </button>
        </div>
      </div>

      <!-- Main Content -->
      <ng-container *ngIf="(hasPrograms$ | async); else emptyState">
        <div class="p-6">
          <table mat-table [dataSource]="programs$ | async" class="w-full">
            <!-- Logo Column -->
            <ng-container matColumnDef="logo">
              <th mat-header-cell *matHeaderCellDef>LOGO</th>
              <td mat-cell *matCellDef="let program">
                <img [src]="program.logo" class="h-10 w-10" alt="program logo">
              </td>
            </ng-container>

            <!-- Code Column -->
            <ng-container matColumnDef="code">
              <th mat-header-cell *matHeaderCellDef>CODE</th>
              <td mat-cell *matCellDef="let program">{{program.code}}</td>
            </ng-container>

            <!-- Acronym Column -->
            <ng-container matColumnDef="acronym">
              <th mat-header-cell *matHeaderCellDef>ACRONYM</th>
              <td mat-cell *matCellDef="let program">{{program.acronym}}</td>
            </ng-container>

            <!-- Objective Column -->
            <ng-container matColumnDef="objective">
              <th mat-header-cell *matHeaderCellDef>OBJECTIVE</th>
              <td mat-cell *matCellDef="let program">{{program.objective}}</td>
            </ng-container>

            <!-- Coordinator Column -->
            <ng-container matColumnDef="coordinator">
              <th mat-header-cell *matHeaderCellDef>COORDINATOR</th>
              <td mat-cell *matCellDef="let program">{{program.coordinator}}</td>
            </ng-container>

            <!-- Participants Column -->
            <ng-container matColumnDef="participants">
              <th mat-header-cell *matHeaderCellDef>PARTICIPANTS</th>
              <td mat-cell *matCellDef="let program">{{program.numberOfParticipants}}</td>
            </ng-container>

            <!-- Status Column -->
            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>STATUS</th>
              <td mat-cell *matCellDef="let program">
                <span class="px-3 py-1 rounded-full" 
                      [ngClass]="{'bg-gray-200': program.status === 'Not Started'}">
                  {{program.status}}
                </span>
              </td>
            </ng-container>

            <!-- Actions Column -->
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>ACTION</th>
              <td mat-cell *matCellDef="let program">
                <button mat-icon-button [matMenuTriggerFor]="menu">
                  <mat-icon>visibility</mat-icon>
                </button>
                <button mat-icon-button color="primary">
                  <mat-icon>edit</mat-icon>
                </button>
                <button mat-icon-button color="warn">
                  <mat-icon>delete</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </div>
      </ng-container>

      <!-- Empty State -->
      <ng-template #emptyState>
        <app-empty-program></app-empty-program>
      </ng-template>
    </div>
  `,
  
  styles: [`
    :host {
      display: flex;
      flex: 1 1 auto;
    }
  `],
  encapsulation: ViewEncapsulation.None
})
export class ListProgramComponent implements OnInit {
  programs$: Observable<Program[]>;
  hasPrograms$: Observable<boolean>;
  searchControl = new FormControl('');
  objectiveControl = new FormControl('all');
  statusControl = new FormControl('all');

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

  
  //@Output() createProgram = new EventEmitter<void>();

  
  constructor(private readonly store: Store,
              private readonly router: Router,
              private readonly dialog: MatDialog
  ) {
    this.programs$ = this.store.select(ProgramSelectors.selectAllPrograms);
    this.hasPrograms$ = this.store.select(ProgramSelectors.selectHasPrograms);
  }

  ngOnInit(): void {
    // Load initial data
    const institutionId = '668ff3709ccb48e2154b4093'; // Get from auth service
    this.store.dispatch(ProgramActions.loadPrograms({ institutionId }));
  }

  createProgram(): void {
    this.router.navigate(['/dashboards/programs/create']);
  }

}
