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
import { map, Observable, Subject, takeUntil } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CreateProgramComponent } from '../create-program/create-program.component';
import { ProgramService } from 'app/core/program/program.service';
import { selectFilteredPrograms } from 'app/state/programs/program.selectors';
import { ProgramState } from 'app/state/programs/program.reducer';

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

  programs$: Observable<Program[]>;
  displayedColumns: string[] = ['logo', 'code', 'acronym', 'objective', 'coordinator', 'participants', 'status', 'action'];

  constructor(
    private readonly store: Store<ProgramState>, 
    private readonly router: Router,
    private readonly dialog: MatDialog
  ) {
  }
  

  ngOnInit(): void {
    this.programs$ = this.store.select(selectFilteredPrograms);
    this.programs$.subscribe(programs => {
      console.log('programs : ', programs);
    });

    // Rediriger vers 'empty' si la liste est vide
    this.programs$.pipe(map(programs => programs.length === 0)).subscribe(isEmpty => {
      if (isEmpty) {
        this.router.navigate(['programs/no-programs']);
      }
    });
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  createProgram(): void {
    this.router.navigateByUrl('programs/create-programs');
  }
  
  openCreateProgramDialog(): void {
    this.dialog.open(CreateProgramComponent, {
      width: '500px',
    });
  }

}
