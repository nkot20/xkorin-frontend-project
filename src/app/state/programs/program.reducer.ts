import { createReducer, on } from '@ngrx/store';
import { Program } from '../../core/program/program.types';
import * as ProgramActions from './program.actions';

export interface ProgramState {
  programs: Program[];
  loading: boolean;
  error: any;
  filters: { search: string; objective: string; status: string };
}

// Initial state
export const initialState: ProgramState = {
  programs: [],
  loading: false,
  error: null,
  filters: { search: '', objective: '', status: '' }
};

// Reducer
export const programReducer = createReducer(
  initialState,
  on(ProgramActions.loadPrograms, state => ({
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
  })),
  on(ProgramActions.applyFilters, (state, { filters }) => ({
    ...state,
    filters
  }))
);
