import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, concatMap } from 'rxjs/operators';
import { Observable, EMPTY, of } from 'rxjs';
import { ParticipantsActions } from './participants.actions';


@Injectable()
export class ParticipantsEffects {

  loadParticipantss$ = createEffect(() => {
    return this.actions$.pipe(

      ofType(ParticipantsActions.loadParticipantss),
      concatMap(() =>
        /** An EMPTY observable only emits completion. Replace with your own observable API request */
        EMPTY.pipe(
          map(data => ParticipantsActions.loadParticipantssSuccess({ data })),
          catchError(error => of(ParticipantsActions.loadParticipantssFailure({ error }))))
      )
    );
  });


  constructor(private actions$: Actions) {}
}
