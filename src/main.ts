import { importProvidersFrom } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { AppComponent } from 'app/app.component';
import { appConfig } from 'app/app.config';
import { appRoutes } from 'app/app.routes';
import { CategoryEffects } from 'app/state/category/category.effects';
import { categoryReducer } from 'app/state/category/category.reducer';

bootstrapApplication(AppComponent, appConfig).catch((err) =>
    console.error(err)
);

// {
//     providers: [
//         importProvidersFrom(
//             RouterModule.forRoot(appRoutes),

//             // configure NgRx modules
//             StoreModule.forRoot({
//                 category: categoryReducer,
//             }),

//             StoreDevtoolsModule.instrument(),
//             EffectsModule.forRoot([CategoryEffects])
//         ),
//     ],
// }
