import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SignInState } from './sign-in.reducer';

export const selectAuthState = createFeatureSelector<SignInState>('sign-in');

export const selectAuthLoading = createSelector(
    selectAuthState,
    (state) => state.loading
);

export const selectAuthError = createSelector(
    selectAuthState,
    (state) => state.error
);

export const selectAuthUser = createSelector(
    selectAuthState,
    (state) => state.user
);
