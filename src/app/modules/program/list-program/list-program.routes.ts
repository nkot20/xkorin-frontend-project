import { importProvidersFrom } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { ListProgramComponent } from './list-program.component';
import { EmptyProgramComponent } from '../empty-program/empty-program.component';
import { ProgramEffects } from 'app/state/programs/program.effects';
import { programReducer, ProgramState } from 'app/state/programs/program.reducer';

export default [
    { 
        path: '',
        component: ListProgramComponent,
        providers: [
            importProvidersFrom(
                StoreModule.forFeature('programs', programReducer),
                EffectsModule.forFeature([ProgramEffects])
            )
        ],
    },
    {
      path: 'empty',
      component: EmptyProgramComponent
    }
] as Routes