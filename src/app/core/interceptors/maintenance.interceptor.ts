import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { MaintenanceService } from '../maintenance/maintenance.service';

export const maintenanceInterceptor: HttpInterceptorFn = (req, next) => {
  const maintenanceService = inject(MaintenanceService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Check if it's a 502 error (Bad Gateway)
      if (error.status === 502) {
        maintenanceService.handleMaintenanceError(error);
      }

      return throwError(() => error);
    })
  );
};
