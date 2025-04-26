import { Routes } from '@angular/router';
import { ApplicationDetailsComponent } from './application-details.component';

export default [
    {
        path: ':id',
        component: ApplicationDetailsComponent,
    },
] as Routes;
