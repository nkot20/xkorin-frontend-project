import { createReducer, on } from '@ngrx/store';
import { signIn, signInSuccess, signInFailure } from './sign-in.actions';
import { User } from 'app/core/user/user.types';

// Definition of initial state
export interface SignInState {
    user: User | null;
    access_token: String | null;
    loading: boolean;
    error: string | null;
}

const initialState: SignInState = {
    user: null,
    access_token: null,
    loading: false,
    error: null,
};

// Creation of reducer
export const signInReducer = createReducer(
    initialState,
    on(signIn, (state) => ({
        ...state,
        loading: true,
        user: null,
        access_token: null,
        error: null,
    })),
    on(signInSuccess, (state, { user, access_token }) => ({
        ...state,
        loading: false,
        user: user,
        access_token: access_token,
        error: null,
    })),
    on(signInFailure, (state, { error }) => ({
        ...state,
        loading: false,
        user: null,
        access_token: null,
        error: error,
    }))
);
