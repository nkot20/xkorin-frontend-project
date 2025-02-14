import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { LuxonDateAdapter } from '@angular/material-luxon-adapter';
import { DateAdapter, MAT_DATE_FORMATS } from '@angular/material/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import {
    PreloadAllModules,
    provideRouter,
    RouterModule,
    withInMemoryScrolling,
    withPreloading,
} from '@angular/router';
import { provideFuse } from '@fuse';
import { provideStore, StoreModule } from '@ngrx/store';
import { appRoutes } from 'app/app.routes';
import { provideAuth } from 'app/core/auth/auth.provider';
import { provideIcons } from 'app/core/icons/icons.provider';
import { provideTransloco } from 'app/core/transloco/transloco.provider';
import { mockApiServices } from 'app/mock-api';
import { provideToastr } from 'ngx-toastr';
import { CategoryEffects } from './state/category/category.effects';
import { categoryReducer } from './state/category/category.reducer';
import { EffectsModule, provideEffects } from '@ngrx/effects';
import { provideStoreDevtools, StoreDevtoolsModule } from '@ngrx/store-devtools';
import { SignInEffects } from './state/sign-in/sign-in.effects';
import { signInReducer } from './state/sign-in/sign-in.reducer';
import { programReducer } from './state/programs/program.reducer';
import { ProgramEffects } from './state/programs/program.effects';
import { TranslocoModule } from '@ngneat/transloco';

export const appConfig: ApplicationConfig = {
    providers: [
        // NgRx config
        importProvidersFrom(
            RouterModule.forRoot(appRoutes),

            // configure NgRx modules
            StoreModule.forRoot({
                category: categoryReducer,
                signIn: signInReducer,
                program: programReducer
            }),

            StoreDevtoolsModule.instrument(),
            EffectsModule.forRoot([CategoryEffects, SignInEffects, ProgramEffects])
        ),
        provideAnimations(),
        provideHttpClient(),
        //Program configurations
        
        provideStore({
            programs: programReducer
        }),
        provideEffects([ProgramEffects]),
        provideStoreDevtools({
            maxAge: 25,
            logOnly: false
        }),
        provideRouter(
            appRoutes,
            withPreloading(PreloadAllModules),
            withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })
        ),

        // Material Date Adapter
        {
            provide: DateAdapter,
            useClass: LuxonDateAdapter,
        },
        {
            provide: MAT_DATE_FORMATS,
            useValue: {
                parse: {
                    dateInput: 'D',
                },
                display: {
                    dateInput: 'DDD',
                    monthYearLabel: 'LLL yyyy',
                    dateA11yLabel: 'DD',
                    monthYearA11yLabel: 'LLLL yyyy',
                },
            },
        },

        // Transloco Config
        provideTransloco(),

        // Fuse
        provideAuth(),
        provideIcons(),
        provideToastr({
            timeOut: 10000,
            positionClass: 'toast-bottom-right',
            preventDuplicates: true,
        }),
        provideFuse({
            mockApi: {
                delay: 0,
                services: mockApiServices,
            },
            fuse: {
                layout: 'classy',
                scheme: 'light',
                screens: {
                    sm: '600px',
                    md: '960px',
                    lg: '1280px',
                    xl: '1440px',
                },
                theme: 'theme-default',
                themes: [
                    {
                        id: 'theme-default',
                        name: 'Default',
                    },
                    {
                        id: 'theme-brand',
                        name: 'Brand',
                    },
                    {
                        id: 'theme-teal',
                        name: 'Teal',
                    },
                    {
                        id: 'theme-rose',
                        name: 'Rose',
                    },
                    {
                        id: 'theme-purple',
                        name: 'Purple',
                    },
                    {
                        id: 'theme-amber',
                        name: 'Amber',
                    },
                ],
            },
        }),
    ],
};
