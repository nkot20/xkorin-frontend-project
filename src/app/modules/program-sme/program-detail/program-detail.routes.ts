import { Routes } from '@angular/router';
import { ProgramDetailComponent } from './program-detail.component';

export default [
    {
        path: ':id',
        component: ProgramDetailComponent,
        data: { breadcrumb: 'DYNAMIC_APPLICATION_NAME' },
    },
] as Routes;
