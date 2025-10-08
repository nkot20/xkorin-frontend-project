import { Routes } from '@angular/router';
import { CandidateNeedsSelectionComponent } from './candidate-needs-selection.component';
export default [
    {
        path: ':id',
        component: CandidateNeedsSelectionComponent,
        data: { breadcrumb: 'Candidate Needs' },
    },
] as Routes;
