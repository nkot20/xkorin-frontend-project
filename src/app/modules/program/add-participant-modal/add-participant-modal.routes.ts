import { RouterModule, Routes } from '@angular/router';
import { AddParticipantModalComponent } from './add-participant-modal.component';
import { NgModule } from '@angular/core';

const routes: Routes = [
    { path: '', component: AddParticipantModalComponent },
];


@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})

export class AddParticipantModalRoutes { };

export { AddParticipantModalComponent };