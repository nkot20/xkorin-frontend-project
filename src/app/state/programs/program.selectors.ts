import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProgramState } from './program.reducer';
import { Program } from '../../core/program/program.types';

// Select global state of programs
export const selectProgramState = createFeatureSelector<ProgramState>('programs');

// Select all the programs
export const selectAllPrograms = createSelector(
  selectProgramState,
  state => state.programs
);

// Select state of the loading
export const selectProgramsLoading = createSelector(
  selectProgramState,
  state => state.loading
);

// Select errors
export const selectProgramsError = createSelector(
  selectProgramState,
  state => state.error
);

// Verifie if we have program
export const selectHasPrograms = createSelector(
  selectAllPrograms,
  programs => programs.length > 0
);

// Select actives filters 
export const selectProgramFilters = createSelector(
  selectProgramState,
  state => state.filters
);

// Select programs filtered
export const selectFilteredPrograms = createSelector(
  selectAllPrograms,
  (programs: Program[]) => {
    console.log('Selector: filtered programs', programs);
    return programs; // Ajoutez votre logique de filtrage ici si nécessaire
  }
);
