import { createAction, props } from '@ngrx/store';
import { Program } from '../../core/program/program.types';

export const loadPrograms = createAction(
  '[Programs] Load Programs'
);

export const loadProgramsSuccess = createAction(
  '[Programs] Load Programs Success',
  props<{ programs: Program[] }>()
);

export const loadProgramsFailure = createAction(
  '[Programs] Load Programs Failure',
  props<{ error: any }>()
);

//Creation of a program
export const createProgram = createAction(
  '[Programs] Create Program',
  props<{ program: Partial<Program> }>()
);

export const createProgramSuccess = createAction(
  '[Programs] Create Program Success',
  props<{ program: Program }>()
);

export const createProgramFailure = createAction(
  '[Programs] Create Program Failure',
  props<{ error: any }>()
);
