import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, mergeMap, catchError, withLatestFrom } from 'rxjs/operators';
import { ProgramService } from '../../core/program/program.service';
import * as ProgramActions from './program.actions';
import { selectProgramsLoading } from './program.selectors';

@Injectable()
export class ProgramEffects {

  /*
  loadPrograms$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProgramActions.loadPrograms),
      withLatestFrom(this.store.select(selectProgramsLoading)),
      mergeMap(([action, loading]) => {
        if (loading) {
          return of(); // Évite un double appel si un chargement est déjà en cours
        }
        return this.programService.getProgramsByInstitutionId(
          action.institutionId,  // Paramètre obligatoire
          0,   // page (défaut : 0)
          10,  // size (défaut : 10)
          'creation_date', // sort (défaut : 'creation_date')
          'asc', // order (défaut : 'asc')
          ''    // search (défaut : vide)
        ).pipe(
          map(programs => ProgramActions.loadProgramsSuccess({ programs })),
          catchError(error => of(ProgramActions.loadProgramsFailure({ error })))
        );
      })
    )
  );
  */

  constructor(
    private readonly actions$: Actions,
    private readonly programService: ProgramService,
    private readonly store: Store
  ) {}
}
