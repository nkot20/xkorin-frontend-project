import { RouterModule, Routes } from '@angular/router';
import { EmptyProgramComponent } from './empty-program.component';

export default [
    {
        path: '',
        component: EmptyProgramComponent,
        resolve: {
            
        },
    },
] as Routes;
