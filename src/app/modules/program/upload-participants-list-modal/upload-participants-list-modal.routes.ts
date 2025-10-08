import { Routes } from '@angular/router';
import { UploadParticipantsListModalComponent } from './upload-participants-list-modal.component';


export const UploadParticipantsModalRoutes: Routes = [
    { 
        path: '', component: UploadParticipantsListModalComponent, 
        runGuardsAndResolvers: 'always' 
    },
];



export { UploadParticipantsListModalComponent };
