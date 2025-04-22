import { RouterModule, Routes } from '@angular/router';
import { AddParticipantComponent } from './add-participant.component';
import { NgModule } from '@angular/core';

const routes: Routes = [
    { path: '', component: AddParticipantComponent },
];


@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})

export class AddParticipantRoutes { };

export { AddParticipantComponent };