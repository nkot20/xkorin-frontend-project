import { HttpErrorResponse, HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';
import { catchError, Observable, throwError, switchMap } from 'rxjs';

// Variable to prevent infinite refresh loops
let isRefreshing = false;

export const authInterceptor = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // This is the initial, correct request clone. We will reuse it.
  const newReq = req.clone({
    withCredentials: true,
  });

  return next(newReq).pipe(
    catchError((error) => {
      // We intercept 401 errors
      if (error instanceof HttpErrorResponse && error.status === 401) {
        // We ignore errors on the signin route and refresh token route
        if (req.url.includes('/auth/signin') || req.url.includes('/auth/token/refresh')) {
          return throwError(() => error);
        }

        // If we're not already refreshing the token
        if (!isRefreshing) {
          isRefreshing = true;

          return authService.refreshToken().pipe(
            switchMap(() => {
              isRefreshing = false;
              // KEY CORRECTION: We replay 'newReq', not a new clone of 'req'.
              return next(newReq);
            }),
            catchError((refreshError) => {
              isRefreshing = false;
              authService.signOut().subscribe(() => {
                // Redirect cleanly to the sign-in page.
                router.navigate(['/sign-in'], {
                  queryParams: { expired: 'true' },
                });
              });
              return throwError(() => refreshError);
            })
          );
        }
      }

      return throwError(() => error);
    })
  );
};
