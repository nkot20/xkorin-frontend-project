import { createAction, props } from '@ngrx/store';
import { User } from 'app/core/user/user.types';

export const signIn = createAction(
    '[Auth] Sign In',
    props<{ credentials: { email: string; password: string } }>()
);

export const signInSuccess = createAction(
    '[Auth] Sign In Success',
    props<{
        user: User;
        access_token: String;
    }>()
);

export const signInFailure = createAction(
    '[Auth] Sign In Failure',
    props<{ error: string }>()
);
