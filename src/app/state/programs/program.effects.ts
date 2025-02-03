import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, mergeMap, catchError } from 'rxjs/operators';
import { ProgramService } from '../../core/program/program.service';
import * as ProgramActions from './program.actions';

@Injectable()
export class ProgramEffects {
  // Effet pour le chargement des programmes
  loadPrograms$ = createEffect(() => 
    this.actions$.pipe(
      ofType(ProgramActions.loadPrograms),
      mergeMap(() => this.programService.getAllPrograms()
        .pipe(
          map(programs => ProgramActions.loadProgramsSuccess({ programs })),
          catchError(error => of(ProgramActions.loadProgramsFailure({ error })))
        ))
    )
  );

  constructor(
    private readonly actions$: Actions,
    private readonly programService: ProgramService,
    private readonly store: Store
  ) {}
}