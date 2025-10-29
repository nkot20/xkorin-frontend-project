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
      mergeMap(({ userOrganisationId }) =>
        this.programService.getProgramsByInstitutionIdWithoutPagination(userOrganisationId).pipe(
          map((response) => {
            // Extract programs array from the response object
            const programs = Array.isArray(response) ? response : response.programs || [];
            return ProgramActions.loadProgramsSuccess({ programs });
          }),
          catchError((error) => {
            return of(ProgramActions.loadProgramsFailure({ error }));
          })
        )
      )
    )
  );

  constructor(private actions$: Actions, private programService: ProgramService) {}
}
