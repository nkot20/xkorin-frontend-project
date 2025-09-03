// FILE: auth.interceptor.ts

import {
    HttpErrorResponse,
    HttpEvent,
    HttpHandlerFn,
    HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from 'app/core/auth/auth.service';
import { catchError, Observable, throwError, switchMap } from 'rxjs';

// Variable to avoid infinite refresh loops
let isRefreshing = false;

export const authInterceptor = (
    req: HttpRequest<unknown>,
    next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
    const authService = inject(AuthService);

    const newReq = req.clone({
        withCredentials: true,
    });

    return next(newReq).pipe(
        catchError((error) => {
            // We intercept 401 errors
            if (error instanceof HttpErrorResponse && error.status === 401) {

                // We ignore errors on the signin route
                if (req.url.includes('/auth/signin')) {
                    return throwError(() => error);
                }

                // If we're not already refreshing the token
                if (!isRefreshing) {
                    isRefreshing = true;

                    return authService.refreshToken().pipe(
                        switchMap(() => {
                            // The refresh succeeded, we replay the original request
                            isRefreshing = false;
                            return next(req.clone({ withCredentials: true }));
                        }),
                        catchError((refreshError) => {
                            // The refresh failed, we disconnect the user
                            isRefreshing = false;
                            authService.signOut().subscribe(() => {
                                location.reload();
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