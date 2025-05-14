import { Routes } from '@angular/router';
import { ProjectDetailsComponent } from './project-details.component';
export default [
    {
        path: ':id',
        component: ProjectDetailsComponent,
    },
] as Routes;
