import { createAction, props } from '@ngrx/store';
import { Program } from '../../core/program/program.types';

export const loadPrograms = createAction(
  '[Program] Load Programs',
  props<{ institutionId: string }>()
);

export const loadProgramsSuccess = createAction(
  '[Program] Load Programs Success',
  props<{ programs: Program[] }>()
);

export const loadProgramsFailure = createAction(
  '[Program] Load Programs Failure',
  props<{ error: any }>()
);


export function applyFilters(arg0: { filters: { search: string; objective: string; status: string; }; }): any {
  throw new Error('Function not implemented.');
}
