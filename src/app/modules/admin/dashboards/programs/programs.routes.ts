import { Routes } from '@angular/router';
import { ProgramsComponent } from './programs.component';
import { CreateProgramComponent } from './create-program/create-program.component';
import { EmptyProgramComponent } from './empty-program/empty-program.component';
import { ListProgramComponent } from './list-program/list-program.component';

export const PROGRAMS_ROUTES: Routes = [
    {
        path: '',
        children: [
            {
                path: '',
                component: ProgramsComponent
            },
            {
              path: 'create',
              component: CreateProgramComponent,
            },
            {
              path: 'empty',
              component: EmptyProgramComponent,
            },
            {
              path: 'list',
              component: ListProgramComponent,
            },
        ]
    }
];