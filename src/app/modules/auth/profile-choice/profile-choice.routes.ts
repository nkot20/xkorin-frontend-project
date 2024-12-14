import { Routes } from '@angular/router';
import { ProfileChoiceComponent } from 'app/modules/auth//profile-choice/profile-choice.component';

export default [
    {
        path: '', // Chemin de la route
        component: ProfileChoiceComponent, // Composant associé
    },
] as Routes;
