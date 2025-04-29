import { Routes } from '@angular/router';
import { ListParticipantsComponent } from './list-participants.component';

export const LIST_PARTICIPANTS_ROUTES: Routes = [
  { 
    path: '', component: ListParticipantsComponent,
    runGuardsAndResolvers: 'always' 
   }
];

export { ListParticipantsComponent };

