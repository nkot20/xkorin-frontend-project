import { RouterModule, Routes } from '@angular/router';
import { UploadParticipantsListModalComponent } from './upload-participants-list-modal.component';
import { NgModule } from '@angular/core';

const routes: Routes = [
    { path: '', component: UploadParticipantsListModalComponent },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})

export class UploadParticipantsModalRoutes { }

export { UploadParticipantsListModalComponent };
