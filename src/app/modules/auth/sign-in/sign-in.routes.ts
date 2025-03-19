import { importProvidersFrom } from '@angular/core';
import { Routes } from '@angular/router';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AuthSignInComponent } from 'app/modules/auth/sign-in/sign-in.component';
import { SignInEffects } from 'app/state/sign-in/sign-in.effects';
import { signInReducer } from 'app/state/sign-in/sign-in.reducer';

export default [
    {
        path: '',
        component: AuthSignInComponent,
        providers: [
            importProvidersFrom(
                // register feature reducer
                StoreModule.forFeature('sign-in', signInReducer),
                // run feature effects
                EffectsModule.forFeature([SignInEffects])
            ),
        ],
    },
] as Routes;
