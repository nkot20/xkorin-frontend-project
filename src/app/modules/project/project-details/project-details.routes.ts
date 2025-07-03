import { Routes } from '@angular/router';
import { ProjectDetailsComponent } from './project-details.component';
export default [
    {
        path: ':id',
        component: ProjectDetailsComponent,
        data: { breadcrumb: 'DYNAMIC_PROJECT_NAME' },
    },
] as Routes;
