import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Observable, Subject, takeUntil } from 'rxjs';
import { EmptyProgramComponent } from './empty-program/empty-program.component';
import { ListProgramComponent } from './list-program/list-program.component';
import * as ProgramActions from '../../../../state/programs/program.actions';
import * as ProgramSelectors from '../../../../state/programs/program.selectors';
import { Program } from '../../../../core/program/program.types';
import { UserService } from '../../../../core/user/user.service';

@Component({
  selector: 'app-programs',
  templateUrl: './programs.component.html',
  styleUrls: ['./programs.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    ReactiveFormsModule,
    EmptyProgramComponent,  // Ajout de l'import
    ListProgramComponent    // Ajout de l'import
  ]
})
export class ProgramsComponent implements OnInit {
  programs$: Observable<Program[]>;
  hasPrograms$: Observable<boolean>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  private readonly _unsubscribeAll: Subject<any> = new Subject<any>();
  institutionId: string;
  
  searchControl = new FormControl('');
  objectiveControl = new FormControl('all');
  statusControl = new FormControl('all');
  
  constructor(
    private readonly store: Store,
    private readonly router: Router,
    private readonly _userService: UserService
  ) {
    this.programs$ = this.store.select(ProgramSelectors.selectAllPrograms);
    this.hasPrograms$ = this.store.select(ProgramSelectors.selectHasPrograms);
    this.loading$ = this.store.select(ProgramSelectors.selectProgramsLoading);
    this.error$ = this.store.select(ProgramSelectors.selectProgramsError);
    
    this.institutionId = localStorage.getItem('institutionId') || '';
    // Redirection basée sur l'état des programmes
    this.hasPrograms$.subscribe(hasPrograms => {
      if (hasPrograms) {
        this.router.navigate(['/dashboards/programs/list']);
      } else {
        this.router.navigate(['/dashboards/programs/empty']);
      }
    });
  }

  ngOnInit(): void {
    const institutionId = localStorage.getItem('institutionId') || '';
    if (institutionId) {
      this.store.dispatch(ProgramActions.loadPrograms({ institutionId }));
    }
  }


}