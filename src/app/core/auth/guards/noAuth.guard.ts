import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';
import { of, switchMap } from 'rxjs';

export const NoAuthGuard: CanActivateFn | CanActivateChildFn = (
    route,
    state
) => {
    const router: Router = inject(Router);

    return inject(AuthService)
        .check()
        .pipe(
            switchMap((authenticated) => {
                // If the user is authenticated...
                if (authenticated) {
                    // Get the user from localStorage
                    const user = JSON.parse(
                        localStorage.getItem('user') || '{}'
                    );

                    // Allow if the user has a temporary password (e.g., allow access to reset-password)
                    if (user.isTemporaryPassword) {
                        return of(true);
                    }

                    // Otherwise redirect to home/dashboard
                    return of(router.parseUrl('dashboards/project'));
                }

                // If not authenticated, allow access
                return of(true);
            })
        );
};
