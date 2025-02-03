import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
    EmptyProgramComponent,
    ListProgramComponent
  ]
})
export class ProgramsComponent implements OnInit {
  programs$: Observable<Program[]>;
  hasPrograms$: Observable<boolean>;
  loading$: Observable<boolean>;

  router: Router;
  _userService: UserService;
  private readonly _unsubscribeAll: Subject<any> = new Subject<any>();
  institutionId: string | null = null;
  
  searchControl = new FormControl('');
  objectiveControl = new FormControl('all');
  statusControl = new FormControl('all');
  
  constructor(private readonly store: Store) {
    this.programs$ = this.store.select(ProgramSelectors.selectAllPrograms);
    this.hasPrograms$ = this.store.select(ProgramSelectors.selectHasPrograms);
    this.loading$ = this.store.select(ProgramSelectors.selectProgramsLoading);
  }

  ngOnInit(): void {
    // Récupérer l'utilisateur courant et charger ses programmes
    this._userService.user$
    .pipe(takeUntil(this._unsubscribeAll))
    .subscribe(user => {
      if (user.id) {
        this._userService.getMe(user.id)
          .pipe(takeUntil(this._unsubscribeAll))
          .subscribe({
            next: (user) => {
              const institutionId = user.institution?._id;
              if (institutionId) {
                this.institutionId = institutionId;
                this.loadPrograms();
              } else {
                console.error('No institution found for current user');
              }
            },
            error: (error) => {
              console.error('Error getting user details:', error);
            }
          });
      } else {
        console.error('No user ID available');
      }
    });
}

ngOnDestroy(): void {
  this._unsubscribeAll.next(null);
  this._unsubscribeAll.complete();
}

private loadPrograms(): void {
  if (!this.institutionId) {
    console.error('Cannot load programs: No institution ID available');
    return;
  }

  this.store.dispatch(ProgramActions.loadPrograms({ 
    institutionId: this.institutionId 
  }));
}

createProgram(): void {
  if (this.institutionId) {
    this.router.navigate(['/programs/create'], {
      queryParams: { institutionId: this.institutionId }
    });
  } else {
    console.error('Cannot create program: No institution ID available');
  }
}
}