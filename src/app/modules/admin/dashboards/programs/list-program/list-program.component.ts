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
import { Observable, Subject, takeUntil } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { UserService } from '../../../../../core/user/user.service';
import { ProgramService } from '../../../../../core/program/program.service';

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
  <div class="programs-container min-h-screen bg-gray-50">
    <!-- Header avec navigation -->
    <div class="px-6 py-4 bg-white border-b">
        <div class="flex items-center text-sm">
            <span class="text-gray-500">Dashboard</span>
            <span class="mx-2 text-gray-400">/</span>
            <span class="text-gray-700">Programs list</span>
        </div>
    </div>

    <!-- Contenu principal -->
    <div class="p-6">
        <!-- Barre de recherche et filtres -->
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
            <div class="flex flex-col md:flex-row gap-4 flex-grow mr-4">
                <mat-form-field appearance="outline" class="w-full md:w-64">
                    <input matInput placeholder="Search Programs...">
                </mat-form-field>

                <div class="flex gap-4">
                    <mat-form-field appearance="outline" class="w-48">
                        <mat-select placeholder="All Objectives">
                            <mat-option value="all">All Objectives</mat-option>
                            <mat-option value="financing">Financing</mat-option>
                        </mat-select>
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="w-48">
                        <mat-select placeholder="All Status">
                            <mat-option value="all">All Status</mat-option>
                            <mat-option value="not-started">Not Started</mat-option>
                        </mat-select>
                    </mat-form-field>
                </div>
            </div>

            <button mat-flat-button color="primary" 
                    class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center"
                    (click)="createProgram()">
                <mat-icon class="mr-2">add</mat-icon>
                Create program
            </button>
        </div>

        <!-- Table des programmes -->
        <div class="bg-white rounded-lg shadow overflow-hidden">
            <table mat-table [dataSource]="programs" class="w-full">
                <!-- Logo Column -->
                <ng-container matColumnDef="logo">
                    <th mat-header-cell *matHeaderCellDef class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"> LOGO </th>
                    <td mat-cell *matCellDef="let program" class="px-6 py-4 whitespace-nowrap">
                        <img [src]="program.logo" alt="Logo" class="h-10 w-10">
                    </td>
                </ng-container>

                <!-- Code Column -->
                <ng-container matColumnDef="code">
                    <th mat-header-cell *matHeaderCellDef class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"> CODE </th>
                    <td mat-cell *matCellDef="let program" class="px-6 py-4">
                        <span class="text-green-600">{{program.code}}</span>
                    </td>
                </ng-container>

                <!-- Autres colonnes... -->
                <ng-container matColumnDef="acronym">
                    <th mat-header-cell *matHeaderCellDef class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"> ACRONYM </th>
                    <td mat-cell *matCellDef="let program" class="px-6 py-4">{{program.acronym}}</td>
                </ng-container>

                <ng-container matColumnDef="objective">
                    <th mat-header-cell *matHeaderCellDef class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"> OBJECTIVE </th>
                    <td mat-cell *matCellDef="let program" class="px-6 py-4">{{program.aim}}</td>
                </ng-container>

                <ng-container matColumnDef="coordinator">
                    <th mat-header-cell *matHeaderCellDef class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"> COORDINATOR </th>
                    <td mat-cell *matCellDef="let program" class="px-6 py-4">{{program.coordinatorName}}</td>
                </ng-container>

                <ng-container matColumnDef="participants">
                    <th mat-header-cell *matHeaderCellDef class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"> PARTICIPANTS </th>
                    <td mat-cell *matCellDef="let program" class="px-6 py-4">{{program.numberOfParticipants}}</td>
                </ng-container>

                <ng-container matColumnDef="status">
                    <th mat-header-cell *matHeaderCellDef class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"> STATUS </th>
                    <td mat-cell *matCellDef="let program" class="px-6 py-4">
                        <span class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                            {{program.status}}
                        </span>
                    </td>
                </ng-container>

                <ng-container matColumnDef="action">
                    <th mat-header-cell *matHeaderCellDef class="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"> ACTION </th>
                    <td mat-cell *matCellDef="let program" class="px-6 py-4">
                        <div class="flex items-center space-x-2">
                            <button mat-icon-button color="primary">
                                <mat-icon>visibility</mat-icon>
                            </button>
                            <button mat-icon-button color="primary">
                                <mat-icon>edit</mat-icon>
                            </button>
                            <button mat-icon-button color="warn">
                                <mat-icon>delete</mat-icon>
                            </button>
                        </div>
                    </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
        </div>
    </div>
</div>
  `,
  styleUrls: ['./list-program.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class ListProgramComponent implements OnInit {
  private _unsubscribeAll: Subject<null> = new Subject<null>();
  
  searchControl = new FormControl('');
  objectiveControl = new FormControl('all');
  statusControl = new FormControl('all');

  programs$: Observable<Program[]>;
  hasPrograms$: Observable<boolean>;
  displayedColumns: string[] = ['logo', 'code', 'acronym', 'objective', 'coordinator', 'participants', 'status', 'action'];
  institutionId: string;
  programs: Program[] = [];

  
  //668ff3709ccb48e2154b4093@Output() createProgram = new EventEmitter<void>();

  
  constructor(private readonly store: Store,
              private readonly router: Router,
              private readonly _programService: ProgramService,
              private readonly dialog: MatDialog
  ) {
    this.programs$ = this.store.select(ProgramSelectors.selectAllPrograms);
    this.hasPrograms$ = this.store.select(ProgramSelectors.selectHasPrograms);
    this.institutionId = localStorage.getItem('institutionId');
  }

  ngOnInit(): void {
     // Dispatch l'action pour charger les programmes
     this.store.dispatch(ProgramActions.loadPrograms({ institutionId: this.institutionId }));

     // Récupérer les programmes via le service
     this._programService.getProgramsByInstitutionId(this.institutionId)
       .pipe(takeUntil(this._unsubscribeAll))
       .subscribe({
         next: (response) => {
           this.programs = response.programs;
           console.log('Programs loaded:', this.programs);
         },
         error: (error) => {
           console.error('Error loading programs:', error);
         }
       });
 
     // Observer les changements dans le store
     this.programs$
       .pipe(takeUntil(this._unsubscribeAll))
       .subscribe(programs => {
         console.log('Programs from store:', programs);
       });
   }
 
   ngOnDestroy(): void {
     this._unsubscribeAll.next(null);
     this._unsubscribeAll.complete();
   }
 
   private loadPrograms(): void {
     this.store.dispatch(ProgramActions.loadPrograms({
       institutionId: this.institutionId
     }));
   }
 

  createProgram(): void {
    this.router.navigate(['/dashboards/programs/create']);
  }

}
