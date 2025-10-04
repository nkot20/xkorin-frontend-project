import { Routes } from '@angular/router';
import { DetailsProgramComponent } from './details-program.component';

export const DetailsProgramRoutes: Routes = [
  {
    path: ':programId',
    component: DetailsProgramComponent,
    data: { breadcrumb: 'DYNAMIC_PROGRAM_NAME' },
    runGuardsAndResolvers: 'always',
  },
];

export { DetailsProgramComponent };
