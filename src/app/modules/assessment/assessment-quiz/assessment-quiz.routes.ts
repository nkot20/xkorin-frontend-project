import { Routes } from '@angular/router';
import { AssessmentQuizComponent } from './assessment-quiz.component';

export default [
    {
        path: ':id',
        component: AssessmentQuizComponent,
    },
] as Routes;
