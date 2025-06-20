import { Routes } from '@angular/router';
import { InvitationComponent } from './invitation.component';

export default [
    {
        path: ':token',
        component: InvitationComponent,
    },
] as Routes;
