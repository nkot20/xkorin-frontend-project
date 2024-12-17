import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { signIn, signInSuccess, signInFailure } from './sign-in.actions';
import { catchError, map, of, switchMap } from 'rxjs';
import { AuthService } from 'app/core/auth/auth.service';

@Injectable()
export class SignInEffects {
    signIn$ = createEffect(() =>
        this.actions$.pipe(
            ofType(signIn),
            switchMap(({ email, password }) =>
                this.authService.signIn({ email, password }).pipe(
                    map((user) => signInSuccess({ user })),
                    catchError((error) =>
                        of(signInFailure({ error: error.message }))
                    )
                )
            )
        )
    );

    constructor(private actions$: Actions, private authService: AuthService) {}
}
