import { Routes } from '@angular/router';
import { DetailsProgramComponent } from './details-program.component';

export const DetailsProgramRoutes: Routes = [
    {
        path: '',
        component: DetailsProgramComponent,
        runGuardsAndResolvers: 'always',
    },
];

export { DetailsProgramComponent };
