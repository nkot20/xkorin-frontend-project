import { Routes } from '@angular/router';
import { ListParticipantsComponent } from './list-participants.component';

export const ListParticipantsRoutes: Routes = [
  { 
    path: '', component: ListParticipantsComponent, 
    runGuardsAndResolvers: 'always' 
  }
];

export { ListParticipantsComponent };

