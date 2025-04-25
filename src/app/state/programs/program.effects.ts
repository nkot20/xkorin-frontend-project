import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, mergeMap, catchError, withLatestFrom, tap } from 'rxjs/operators';
import { ProgramService } from '../../core/program/program.service';
import * as ProgramActions from './program.actions';
import { selectProgramsLoading } from './program.selectors';

@Injectable()
export class ProgramEffects {
  loadPrograms$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProgramActions.loadPrograms),
      tap(() => console.log('Dispatching load programs')), // Log de débogage
      mergeMap(({ institutionId }) =>
        this.programService.getProgramsByInstitutionIdWithoutPagination(institutionId).pipe(
          tap(response => console.log('API Response:', response)), // Log de la réponse
          map((programs) => ProgramActions.loadProgramsSuccess({ programs })),
          catchError((error) => {
            console.error('API Error:', error);
            return of(ProgramActions.loadProgramsFailure({ error }));
          })
        )
      )
    )
  );

  constructor(
    private actions$: Actions,
    private programService: ProgramService
  ) {}
}
