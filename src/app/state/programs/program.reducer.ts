import { createReducer, on } from '@ngrx/store';
import { Program } from '../../core/program/program.types';
import * as ProgramActions from './program.actions';

// Interface définissant la structure de l'état
export interface ProgramState {
  programs: Program[];     // Liste des programmes
  loading: boolean;        // Indicateur de chargement
  error: any;             // Stockage des erreurs
  selectedProgramId: string | null; // ID du programme sélectionné
}

// État initial
export const initialState: ProgramState = {
  programs: [],
  loading: false,
  error: null,
  selectedProgramId: null
};

// Reducer avec gestion des différentes actions
export const programReducer = createReducer(
  initialState,
  
  // Gestion du chargement
  on(ProgramActions.loadPrograms, state => ({
    ...state,
    loading: true,
    error: null
  })),

  // Succès du chargement
  on(ProgramActions.loadProgramsSuccess, (state, { programs }) => ({
    ...state,
    programs,
    loading: false,
    error: null
  })),

  // Échec du chargement
  on(ProgramActions.loadProgramsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  // Création d'un programme en cours
  on(ProgramActions.createProgram, state => ({
    ...state,
    loading: true,
    error: null
  })),

  // Succès de la création
  on(ProgramActions.createProgramSuccess, (state, { program }) => ({
    ...state,
    programs: [...state.programs, program],
    loading: false
  })),

  // Échec de la création
  on(ProgramActions.createProgramFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  }))
);