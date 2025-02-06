import { createReducer, on } from '@ngrx/store';
import { Program } from '../../core/program/program.types';
import * as ProgramActions from './program.actions';

// Interface définissant la structure de l'état
export interface ProgramState {
  programs: Program[];     // Liste des programmes
  loading: boolean;        // Indicateur de chargement
  error: any;             // Stockage des erreurs}
}

// État initial
export const initialState: ProgramState = {
  programs: [],
  loading: false,
  error: null
};

// Reducer avec gestion des différentes actions
export const programReducer = createReducer(
  initialState,
  on(ProgramActions.loadPrograms, (state) => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ProgramActions.loadProgramsSuccess, (state, { programs }) => ({
    ...state,
    programs,
    loading: false
  })),
  on(ProgramActions.loadProgramsFailure, (state, { error }) => ({
    ...state,
    error,
    loading: false
  }))
);