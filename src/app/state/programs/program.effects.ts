import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { map, mergeMap, catchError, withLatestFrom } from 'rxjs/operators';
import { ProgramService } from '../../core/program/program.service';
import { loadPrograms, loadProgramsSuccess, loadProgramsFailure } from './program.actions';
import { selectProgramsLoading } from './program.selectors';

@Injectable()
export class ProgramEffects {

  loadPrograms$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadPrograms),
      withLatestFrom(this.store.select(selectProgramsLoading)),
      mergeMap(([action, loading]) => {
        if (loading) {
          return of();
        }
        return this.programService.getProgramsByInstitutionId(     
          0,   // page (default : 0)
          10,  // size (default : 10)
          'creation_date', // sort (default : 'creation_date')
          'asc', // order (default : 'asc')
          '' ,  // default search
          action.institutionId, // Params obligated
        ).pipe(
          map(programs => loadProgramsSuccess({ programs })),
          catchError(error => of(loadProgramsFailure({ error })))
        );
      })
    )
  );


  constructor(
    private readonly actions$: Actions,
    private readonly programService: ProgramService,
    private readonly store: Store
  ) {}
}
