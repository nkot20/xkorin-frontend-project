import { Routes } from '@angular/router';
import { ApplicationDetailsComponent } from './application-details.component';

export default [
    {
        path: ':id',
        component: ApplicationDetailsComponent,
        data: { breadcrumb: 'DYNAMIC_APPLICATION_NAME' },
    },
] as Routes;
