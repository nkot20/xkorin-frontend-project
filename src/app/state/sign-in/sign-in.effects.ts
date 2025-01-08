import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { signIn, signInSuccess, signInFailure } from './sign-in.actions';
import { catchError, map, of, switchMap } from 'rxjs';
import { AuthService } from 'app/core/auth/auth.service';

@Injectable()
export class SignInEffects {
    signIn$ = createEffect(() =>
        this.actions$.pipe(
            ofType(signIn), // litsen "signIn"
            switchMap(({ credentials }) =>
                this.authService.signIn(credentials).pipe(
                    // call service
                    map((response) =>
                        // xreate succes action
                        signInSuccess({
                            user: response.user,
                            access_token: response.accessToken,
                        })
                    ),
                    catchError((error) =>
                        //    create failure action
                        of(signInFailure({ error: error.message }))
                    )
                )
            )
        )
    );

    constructor(private actions$: Actions, private authService: AuthService) {}
}
