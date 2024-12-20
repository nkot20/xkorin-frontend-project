import { createReducer, on } from '@ngrx/store';
import { signIn, signInSuccess, signInFailure } from './sign-in.actions';

// Definition of initial state
export interface SignInState {
    user: { id: string; email: string; token: string } | null;
    loading: boolean;
    error: string | null;
}

const initialState: SignInState = {
    user: null,
    loading: false,
    error: null,
};

// Creation of reducer
export const signInReducer = createReducer(
    initialState,
    on(signIn, (state) => ({
        ...state,
        loading: true,
        error: null,
    })),
    on(signInSuccess, (state, { user }) => ({
        ...state,
        loading: false,
        user: user,
        error: null,
    })),
    on(signInFailure, (state, { error }) => ({
        ...state,
        loading: false,
        user: null,
        error: error,
    }))
);
