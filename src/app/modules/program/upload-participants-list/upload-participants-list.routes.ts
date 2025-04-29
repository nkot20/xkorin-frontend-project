import { Routes } from '@angular/router';
import { UploadParticipantsListComponent } from './upload-participants-list.component';


export const UploadParticipantsRoutes: Routes = [
    { 
        path: '', component: UploadParticipantsListComponent,
        runGuardsAndResolvers: 'always'
    },
];


export { UploadParticipantsListComponent };
