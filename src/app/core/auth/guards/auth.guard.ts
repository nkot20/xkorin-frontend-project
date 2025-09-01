import { inject } from '@angular/core';
import {
    CanActivateChildFn,
    CanActivateFn,
    Router,
    RouterStateSnapshot,
    UrlTree,
} from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';
import { of, switchMap, Observable } from 'rxjs';

/**
 * The authentication guard.
 * It checks for a valid session and user roles before allowing access to a route.
 */
export const AuthGuard: CanActivateFn | CanActivateChildFn = (
    route,
    state
): Observable<boolean | UrlTree> => {
    const router: Router = inject(Router);
    const authService: AuthService = inject(AuthService);

    // First, check for a valid session using the check() method.
    // This is the core of the guard's logic.
    return authService.check().pipe(
        switchMap((authenticated) => {
            // If the user is not authenticated...
            if (!authenticated) {
                // Redirect them to the sign-in page, passing the attempted URL as a redirect parameter.
                const redirectURL =
                    state.url === '/sign-out' ? '' : `redirectURL=${state.url}`;
                const urlTree = router.parseUrl(`sign-in?${redirectURL}`);
                return of(urlTree);
            }

            // If the user IS authenticated, we can now safely check their roles.
            const requiredRoles = route.data?.roles as number[];

            // If the route does not require any specific roles, allow access.
            if (!requiredRoles || requiredRoles.length === 0) {
                return of(true);
            }

            // KEY CORRECTION: Get the user object directly from the auth service.
            // This is now safe because the check() method has completed and populated the user data.
            // This avoids the race condition that caused the 'cannot read properties of undefined' error.
            const user = authService.user;

            // As a safety measure, check if the user object or roles array is missing.
            if (!user || !user.role) {
                // If roles are missing, deny access for security reasons.
                return of(router.parseUrl('/access-denied')); // Or any other appropriate route
            }

            // Check if the user has at least one of the required roles.
            const hasRequiredRole = user.role.some((role) =>
                requiredRoles.includes(role)
            );

            // If the user has the required role, allow access.
            if (hasRequiredRole) {
                return of(true);
            }

            // If the user does not have the required role, redirect to an 'access denied' page.
            return of(router.parseUrl('/access-denied'));
        })
    );
};
