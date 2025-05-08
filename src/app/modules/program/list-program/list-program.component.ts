import { Component, OnInit, OnDestroy, ViewEncapsulation } from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { filter, map, Observable, Subject, take, takeUntil, tap, finalize } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';
import { selectAllPrograms, selectProgramsError, selectProgramsLoading } from 'app/state/programs/program.selectors';
import { ProgramState } from 'app/state/programs/program.reducer';
import { loadPrograms } from 'app/state/programs/program.actions';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
  selector: 'list-program',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    AsyncPipe,
    TranslocoModule
  ],
  templateUrl: './list-program.component.html',
  styleUrls: ['./list-program.component.scss'],
  encapsulation: ViewEncapsulation.None,
  styles: [`
    .bg-light-blue {
      background-color: #f8faff !important;
    }
  `]
})
export class ListProgramComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = ['logo', 'acronym', 'objective', 'coordinator', 'participants', 'amount', 'status', 'action'];
  searchControl = new FormControl('');
  destroy$ = new Subject<void>();
  institutionId: string = (localStorage.getItem('institutionId') ?? '').toString();

  programs$: Observable<any[]>;
  error$: Observable<any>;
  loading$: Observable<boolean>;
  isLoading: boolean = true;

  constructor(
    private readonly store: Store<ProgramState>, 
    private readonly router: Router,
    private readonly dialog: MatDialog
  ) {
  }

  ngOnInit(): void {
    this.programs$ = this.store.select(selectAllPrograms);
    this.error$ = this.store.select(selectProgramsError);
    this.loading$ = this.store.select(selectProgramsLoading);
    
    // Surveiller l'état de chargement pour mettre à jour isLoading
    this.loading$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(loading => {
      this.isLoading = loading;
    });

    this.loadPrograms();
  }

  private loadPrograms(): void {
    this.store.select(selectProgramsLoading).pipe(
      take(1),
      filter(loading => !loading),
      tap(() => {
        this.store.dispatch(loadPrograms({ institutionId: this.institutionId }));
      }),
    ).subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  createProgram(): void {
    this.router.navigate(['programs/new']);
  }

  viewParticipants(programId: string): void {
    this.router.navigate(['/programs', programId, 'participants']);
  }
}
