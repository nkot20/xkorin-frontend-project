import {
    ActivatedRouteSnapshot,
    Router,
    RouterStateSnapshot,
    Routes,
} from '@angular/router';
import { MoreInfosComponent } from './more-infos.component';
import { inject } from '@angular/core';
import { catchError, of, switchMap, throwError } from 'rxjs';
import { InstitutionService } from '../../../core/institution/institution.service';
import { AuthService } from '../../../core/auth/auth.service';

const institutionResolver = (
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
) => {
    const institutionService = inject(InstitutionService);
    const authService = inject(AuthService);
    const router = inject(Router);

    // First, check if the user has a valid session cookie.
    return authService.check().pipe(
        switchMap((authenticated) => {
            // If the user is authenticated, proceed to get the institutions.
            if (authenticated) {
                return institutionService.getInstitutions();
            }

            // If not authenticated, redirect to the sign-in page and cancel navigation.
            router.navigate(['/sign-in']);
            return of(null); // This prevents the component from loading
        }),
        catchError((error) => {
            // If any error occurs (either in check() or getInstitutions()), redirect.

            router.navigate(['/sign-in']);
            return throwError(() => new Error('Failed to load institutions'));
        })
    );
};

export default [
    {
        path: '',
        component: MoreInfosComponent,
        resolve: {
            institutions: institutionResolver,
        },
    },
] as Routes;
