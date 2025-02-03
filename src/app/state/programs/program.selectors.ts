import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProgramState } from './program.reducer';

// Sélecteur de base pour l'état des programmes
export const selectProgramState = createFeatureSelector<ProgramState>('programs');

// Sélectionne tous les programmes
export const selectAllPrograms = createSelector(
  selectProgramState,
  state => state.programs
);

// Sélectionne l'état de chargement
export const selectProgramsLoading = createSelector(
  selectProgramState,
  (state: ProgramState) => state.loading
);

// Sélectionne les erreurs
export const selectProgramsError = createSelector(
  selectProgramState,
  (state: ProgramState) => state.error
);


// Vérifie s'il y a des programmes
export const selectHasPrograms = createSelector(
  selectAllPrograms,
  programs => programs.length > 0
);
