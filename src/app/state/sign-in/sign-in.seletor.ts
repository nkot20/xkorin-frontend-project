import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SignInState } from './sign-in.reducer';

export const selectAuthState = createFeatureSelector<SignInState>('sign-in');

export const selectSignInLoading = createSelector(
    selectAuthState,
    (state) => state.loading
);

export const selectSignInError = createSelector(
    selectAuthState,
    (state) => state.error
);

export const selectSignInUser = createSelector(
    selectAuthState,
    (state) => state.user
);

export const selectSignInToken = createSelector(
    selectAuthState,
    (state) => state.access_token
);
