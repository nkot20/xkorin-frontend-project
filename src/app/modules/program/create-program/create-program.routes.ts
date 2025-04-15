import { RouterModule, Routes } from '@angular/router';
import { CreateProgramComponent } from './create-program.component';
import { NgModule } from '@angular/core';

const routes: Routes = [
    { path: '', component: CreateProgramComponent },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})

export class CreateProgramRoutes { }
export { CreateProgramComponent };

