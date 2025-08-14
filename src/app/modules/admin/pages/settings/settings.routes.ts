import { Routes } from '@angular/router';
import { SettingsComponent } from 'app/modules/admin/pages/settings/settings.component';

export default [
    {
        path     : '',
        component: SettingsComponent,
    },
    {
        path     : 'account',
        component: SettingsComponent,
    },
] as Routes;
