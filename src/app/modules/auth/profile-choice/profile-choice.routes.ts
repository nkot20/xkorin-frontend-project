import { importProvidersFrom } from '@angular/core';
import { Routes } from '@angular/router';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { ProfileChoiceComponent } from 'app/modules/auth//profile-choice/profile-choice.component';
import { CategoryEffects } from 'app/state/category/category.effects';
import { categoryReducer } from 'app/state/category/category.reducer';

export default [
    {
        path: '',
        component: ProfileChoiceComponent,
        providers: [
            importProvidersFrom(
                // register feature reducer
                StoreModule.forFeature('category', categoryReducer),
                // run feature effects
                EffectsModule.forFeature([CategoryEffects])
            ),
        ],
    },
] as Routes;
