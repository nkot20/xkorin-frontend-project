import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';
import { of, switchMap } from 'rxjs';

export const NoAuthGuard: CanActivateFn | CanActivateChildFn = (route, state) => {
  const router: Router = inject(Router);
  const authService: AuthService = inject(AuthService);

  return authService.check().pipe(
    switchMap((authenticated) => {
      // If the user is authenticated...
      if (authenticated) {
        // Get the user from localStorage
        const user = JSON.parse(localStorage.getItem('user') || '{}');

        // Allow if the user has a temporary password (e.g., allow access to reset-password)
        if (user.isTemporaryPassword) {
          return of(true);
        }

        // Redirect based on user role (same logic as sign-in component)
        const roleArray = user.role || [];
        const isTemporaryPassword = user.isTemporaryPassword === true;

        if (roleArray.includes(3) || roleArray.includes(4)) {
          return of(router.parseUrl('/dashboard'));
        } else if (roleArray.includes(5)) {
          return of(router.parseUrl('/dashboards/institution'));
        } else if (roleArray.includes(8)) {
          if (isTemporaryPassword) {
            return of(router.parseUrl('/change-temporary-password'));
          } else {
            return of(router.parseUrl('/jury/home'));
          }
        } else {
          // Fallback in case no role matches
          return of(router.parseUrl('/dashboard'));
        }
      }

      // If not authenticated, allow access
      return of(true);
    })
  );
};
