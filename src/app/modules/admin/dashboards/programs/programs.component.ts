import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Program } from '../../../../core/program/program.types';
import * as ProgramActions from '../../../../state/programs/program.actions';
import * as ProgramSelectors from '../../../../state/programs/program.selectors';
import { Observable, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';



@Component({
  selector: 'app-programs',
  standalone: true,
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './programs.component.html',
  styleUrls: ['./programs.component.css']
})
export class ProgramsComponent implements OnInit, OnDestroy {
  programs$: Observable<Program[]>;
  loading$: Observable<boolean>;
  hasPrograms$: Observable<boolean>;
  error$: Observable<any>;
  private subscription = new Subscription();

  displayedColumns: string[] = ['logo', 'code', 'acronym', 'objective', 'coordinator', 'participants', 'status', 'action'];
  programs: Program[] = [
    {
      logo: 'assets/unep-logo.png',
      code: 'CODE1234',
      acronym: 'PDLM',
      objective: 'Financing',
      coordinator: 'NGUESSONG Marie-Ange',
      participants: 200,
      status: 'Not Started'
    }
    // Ajoutez d'autres programmes ici
  ];

  constructor(private store: Store,  private router: Router) {
    this.programs$ = this.store.select(ProgramSelectors.selectAllPrograms);
    this.loading$ = this.store.select(ProgramSelectors.selectProgramsLoading);
    this.hasPrograms$ = this.store.select(ProgramSelectors.selectHasPrograms);
    this.error$ = this.store.select(ProgramSelectors.selectProgramsError);
  }
  

  ngOnInit(): void {
    this.store.dispatch(ProgramActions.loadPrograms());
  
    const sub = this.hasPrograms$.subscribe(hasPrograms => {
      if (hasPrograms !== undefined) { 
        this.router.navigate([hasPrograms ? '/programs/list' : '/programs/empty']);
      }
    });

    this.subscription.add(sub);

  }
    
  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}


