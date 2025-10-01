import { createAction, props } from '@ngrx/store';
import { Program } from '../../core/program/program.types';

export const loadPrograms = createAction(
  '[Program] Load Programs',
  props<{ userOrganisationId: string }>()
);

export const loadProgramsSuccess = createAction(
  '[Program] Load Programs Success',
  props<{ programs: Program[] }>()
);

export const loadProgramsFailure = createAction(
  '[Program] Load Programs Failure',
  props<{ error: string }>()
);

export const applyFilters = createAction(
  '[Program] Apply Filters',
  props<{ filters: { search: string; objective: string; status: string } }>()
);
