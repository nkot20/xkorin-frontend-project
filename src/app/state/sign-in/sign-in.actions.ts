import { createAction, props } from '@ngrx/store';

export const signIn = createAction(
    '[Auth] Sign In',
    props<{ email: string; password: string }>()
);

export const signInSuccess = createAction(
    '[Auth] Sign In Success',
    props<{ user: { id: string; email: string; token: string } }>()
);

export const signInFailure = createAction(
    '[Auth] Sign In Failure',
    props<{ error: string }>()
);
