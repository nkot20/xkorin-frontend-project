import { RouterModule, Routes } from '@angular/router';
import { UploadParticipantsListComponent } from './upload-participants-list.component';
import { NgModule } from '@angular/core';

const routes: Routes = [
    { path: '', component: UploadParticipantsListComponent },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})

export class UploadParticipantsRoutes { }

export { UploadParticipantsListComponent };
