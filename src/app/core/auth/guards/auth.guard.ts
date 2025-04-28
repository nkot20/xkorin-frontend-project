import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';
import { UserService } from 'app/core/user/user.service';
import { of, switchMap } from 'rxjs';

export const AuthGuard: CanActivateFn | CanActivateChildFn = (route, state) => {
    const router: Router = inject(Router);
    const authService: AuthService = inject(AuthService);
    const userService: UserService = inject(UserService);

    // Get the required roles from the route data
    const requiredRoles = route.data?.roles as number[];

    // Check authentication, then check roles if needed
    return authService.check().pipe(
        switchMap((authenticated) => {
            // If the user is not authenticated...
            if (!authenticated) {
                // Redirect to the login page with a redirectURL parameter
                const redirectURL =
                    state.url === '/sign-out' ? '' : `redirectURL=${state.url}`;
                const urlTree = router.parseUrl(`home?${redirectURL}`);
                return of(urlTree);
            }

            // If no roles are required for this route
            if (!requiredRoles || requiredRoles.length === 0) {
                // Allow access because the user is authenticated
                return of(true);
            }

            // Check the user's roles
            return userService.user$.pipe(
                switchMap((user) => {
                    // Check if the user has at least one of the required roles
                    const hasRequiredRole = user.role.some((role) =>
                        requiredRoles.includes(role)
                    );

                    if (hasRequiredRole) {
                        // Allow access
                        return of(true);
                    } else {
                        // Redirect to an access denied page or a default dashboard
                        return of(router.parseUrl('/access-denied'));

                        // Alternative: redirect to a page based on the user's role
                        // const defaultRoute = user.role.includes(UserRoles.COMPANY_EMPLOYEE)
                        //     ? '/dashboards/sme'
                        //     : '/dashboards/institution';
                        // return of(router.parseUrl(defaultRoute));
                    }
                })
            );
        })
    );
};
