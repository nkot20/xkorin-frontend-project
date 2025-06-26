import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { throwError, timer } from 'rxjs';
import { catchError, retryWhen, concatMap } from 'rxjs/operators';

export const networkErrorInterceptor: HttpInterceptorFn = (req, next) => {
    const MAX_RETRIES = 2;
    const RETRY_DELAY = 1000;

    function processClientError(error: HttpErrorResponse): any {
        let errorType: string;
        let userMessage: string;

        if (error.status === 0) {
            if (!navigator.onLine) {
                errorType = 'OFFLINE';
                userMessage =
                    'You are offline. Please check your internet connection.';
            } else {
                errorType = 'NETWORK_ERROR';
                userMessage =
                    'Cannot reach the server. Please check your connection.';
            }
        } else if ((error as any).name === 'TimeoutError') {
            errorType = 'TIMEOUT';
            userMessage = 'The request took too long. Please try again.';
        } else {
            errorType = 'CONNECTION_ERROR';
            userMessage = 'Connection problem. Please try again.';
        }

        return {
            ...error,
            isClientError: true,
            clientErrorType: errorType,
            clientErrorMessage: userMessage,
        };
    }

    return next(req).pipe(
        retryWhen((errors) =>
            errors.pipe(
                concatMap((error, index) => {
                    if (isClientSideError(error) && index < MAX_RETRIES) {
                        console.log(
                            `Retrying connection attempt ${
                                index + 1
                            }/${MAX_RETRIES}`
                        );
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

            // Let backend errors pass through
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
}
