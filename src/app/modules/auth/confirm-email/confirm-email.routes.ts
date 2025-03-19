import {
    ActivatedRouteSnapshot,
    Router,
    RouterStateSnapshot,
    Routes,
} from '@angular/router';
import { ConfirmEmailComponent } from './confirm-email.component';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';

const confirmEmailResolver = (
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
) => {
    const authService = inject(AuthService);
    const token = route.paramMap.get('token');
    const router = inject(Router);

    return authService.confirmEmail(token).pipe(
        catchError((error) => {
            console.error('Error in resolver', error);
            const parentUrl = state.url.split('/').slice(0, -1).join('/');
            router.navigateByUrl(parentUrl);
            return throwError(error);
        })
    );
};

export default [
    {
        path: '',
        component: ConfirmEmailComponent,
        resolve: {
            confirmation: confirmEmailResolver,
        },
    },
] as Routes;
