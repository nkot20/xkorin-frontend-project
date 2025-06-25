
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { throwError, timer } from 'rxjs';
import { catchError, retryWhen, concatMap } from 'rxjs/operators';

export const networkErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const MAX_RETRIES = 2;
  const RETRY_DELAY = 1000;

  return next(req).pipe(
    retryWhen(errors => 
      errors.pipe(
        concatMap((error, index) => {
          if (isClientSideError(error) && index < MAX_RETRIES) {
            console.log(`Tentative de reconnexion ${index + 1}/${MAX_RETRIES}`);
            return timer(RETRY_DELAY * (index + 1));
          }
          return throwError(() => error);
        })
      )
    ),
    catchError((error: HttpErrorResponse) => {
      if (isClientSideError(error)) {
        const clientError = processClientError(error);
        return throwError(() => clientError);
      }
      
      // Laisser passer les erreurs backend
      return throwError(() => error);
    })
  );
};

function isClientSideError(error: HttpErrorResponse): boolean {
  return (
    error.status === 0 ||
    error.status === -1 ||
    (error as any).name === 'TimeoutError' ||
    error.error instanceof ProgressEvent
  );
  
function processClientError(error: HttpErrorResponse): any {
  let errorType: string;
  let userMessage: string;

  if (error.status === 0) {
    if (!navigator.onLine) {
      errorType = 'OFFLINE';
      userMessage = 'Vous êtes hors ligne. Vérifiez votre connexion internet.';
    } else {
      errorType = 'NETWORK_ERROR';
      userMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
    }
  } else if ((error as any).name === 'TimeoutError') {
    errorType = 'TIMEOUT';
    userMessage = 'La demande a pris trop de temps. Réessayez.';
  } else {
    errorType = 'CONNECTION_ERROR';
    userMessage = 'Problème de connexion. Veuillez réessayer.';
  }

  return {
    ...error,
    isClientError: true,
    clientErrorType: errorType,
    clientErrorMessage: userMessage
  };
}