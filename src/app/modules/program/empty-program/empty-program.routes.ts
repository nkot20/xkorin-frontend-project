import { RouterModule, Routes } from '@angular/router';
import { EmptyProgramComponent } from './empty-program.component';
import { NgModule } from '@angular/core';

const routes: Routes = [
    { path: '', component: EmptyProgramComponent },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})

export class EmptyProgramRoutes { }
