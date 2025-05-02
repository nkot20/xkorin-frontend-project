import { Component, Input, Output, EventEmitter, OnInit, ViewEncapsulation, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';
import { Program } from 'app/core/program/program.types';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { filter, map, Observable, Subject, take, takeUntil, tap } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CreateProgramComponent } from '../create-program/create-program.component';
import { ProgramService } from 'app/core/program/program.service';
import { selectFilteredPrograms, selectProgramsError, selectProgramsLoading } from 'app/state/programs/program.selectors';
import { ProgramState } from 'app/state/programs/program.reducer';
import { loadPrograms } from 'app/state/programs/program.actions';

@Component({
  selector: 'app-list-program',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './list-program.component.html',
  styleUrls: ['./list-program.component.css']
})
export class ListProgramComponent implements OnInit, OnDestroy {
  private _unsubscribeAll: Subject<null> = new Subject<null>();

  searchControl = new FormControl('');
  objectiveControl = new FormControl('all');
  statusControl = new FormControl('all');
  institutionId: string = (localStorage.getItem('institutionId') ?? '').toString();

  programs$: Observable<Program[]>;
  _programService: ProgramService;
  displayedColumns: string[] = ['logo', 'code', 'acronym', 'objective', 'coordinator', 'participants', 'status', 'action'];
  error$: Observable<any>;
  loading$: Observable<boolean>;

  constructor(
    private readonly store: Store<ProgramState>, 
    private readonly router: Router,
    private readonly dialog: MatDialog
  ) {
  }
  
//6675cc8228464981b4cbc539
ngOnInit(): void {
  this.initStreams();
  this.loadPrograms();
}

private initStreams(): void {
  this.programs$ = this.store.select(selectFilteredPrograms).pipe(
    tap(programs => console.log('Component: received programs', programs))
  );
  
  this.loading$ = this.store.select(selectProgramsLoading);
  this.error$ = this.store.select(selectProgramsError);
}

  private loadPrograms(): void {
    this.store.select(selectProgramsLoading).pipe(
      take(1),
      filter(loaded => !loaded),
      tap(() => console.log('Dispatching load action'))
    ).subscribe(() => {
      this.store.dispatch(loadPrograms({ institutionId: this.institutionId }));
    });
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  createProgram(): void {
    this.router.navigateByUrl('/programs/create-programs');
  }
  
  viewParticipants(programId: string): void {
    this.router.navigate(['/programs/list-participants', programId]);
  }
  
  openCreateProgramDialog(): void {
    this.dialog.open(CreateProgramComponent, {
      width: '500px',
    });
  }

}
