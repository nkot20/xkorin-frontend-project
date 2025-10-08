import { Routes } from '@angular/router';
import { ModalConfirmDistributionComponent } from './modal-confirm-distribution.component';

export const ModalConfirmDistributionRoutes: Routes = [
    { 
        path: '', 
        component: ModalConfirmDistributionComponent, 
        runGuardsAndResolvers: 'always' 
    },
];

export { ModalConfirmDistributionComponent }; 