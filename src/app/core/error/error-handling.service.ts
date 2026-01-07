import { Injectable, signal } from '@angular/core';
import { BehaviorSubject, fromEvent, merge } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';

export interface ErrorInfo {
  type: 'backend' | 'network' | 'timeout' | 'offline';
  message: string;
  canRetry: boolean;
  isTemporary: boolean;
  isMaintenance?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ErrorHandlingService {
  private networkStatus$ = new BehaviorSubject<boolean>(navigator.onLine);

  // Signal for online status (Angular 17+)
  isOnline = signal(navigator.onLine);

  constructor() {
    this.initNetworkStatusMonitoring();
  }

  /**
   * Processes an error and returns structured error information
   */
  processError(error: any): ErrorInfo {
    // Client-side errors (network, timeout, etc.)
    if (error.isClientError) {
      return this.handleClientError(error);
    }

    // Backend errors – use the backend's message
    return this.handleBackendError(error);
  }

  /**
   * Returns an observable of network status
   */
  getNetworkStatus() {
    return this.networkStatus$.asObservable();
  }

  /**
   * Handles client-side errors
   */
  private handleClientError(error: any): ErrorInfo {
    switch (error.clientErrorType) {
      case 'OFFLINE':
        return {
          type: 'offline',
          message: 'You are offline. Please check your internet connection.',
          canRetry: true,
          isTemporary: true,
        };

      case 'NETWORK_ERROR':
        return {
          type: 'network',
          message: 'Unable to reach the server. Please check your connection.',
          canRetry: true,
          isTemporary: true,
        };

      case 'TIMEOUT':
        return {
          type: 'timeout',
          message: 'The request timed out. Please try again.',
          canRetry: true,
          isTemporary: true,
        };

      default:
        return {
          type: 'network',
          message: error.clientErrorMessage || 'A network issue occurred.',
          canRetry: true,
          isTemporary: true,
        };
    }
  }

  /**
   * Handles backend errors
   */
  private handleBackendError(error: any): ErrorInfo {
    // Special handling for 502 Bad Gateway - Maintenance mode
    if (error?.status === 502) {
      return {
        type: 'backend',
        message: 'The application is currently under maintenance. Please try again later.',
        canRetry: true,
        isTemporary: true,
        isMaintenance: true,
      };
    }

    let message = 'An error occurred';

    // Try to extract the message from common backend error structures
    if (error?.error) {
      if (typeof error.error === 'string') {
        // If error.error is a string, try to parse it as JSON
        try {
          const parsed = JSON.parse(error.error);
          if (parsed?.message) {
            message = parsed.message;
          } else if (parsed?.error?.message) {
            message = parsed.error.message;
          }
        } catch {
          message = error.error;
        }
      } else if (error.error.message) {
        message = error.error.message;
      } else if (error.error.error && error.error.error.message) {
        message = error.error.error.message;
      }
    } else if (error?.message) {
      // Direct error message
      message = error.message;
    } else if (typeof error === 'string') {
      // Error is a string
      message = error;
    }

    // Fallback: try to find any 'message' property deeply
    if (message === 'An error occurred') {
      const deepMessage = this.findDeepMessage(error);
      if (deepMessage) {
        message = deepMessage;
      }
    }

    return {
      type: 'backend',
      message: message,
      canRetry: false,
      isTemporary: false,
    };
  }

  /**
   * Recursively searches for a 'message' property in an object
   */
  private findDeepMessage(obj: any): string | null {
    if (!obj || typeof obj !== 'object') return null;
    if (obj.message && typeof obj.message === 'string') return obj.message;
    for (const key of Object.keys(obj)) {
      const found = this.findDeepMessage(obj[key]);
      if (found) return found;
    }
    return null;
  }

  /**
   * Initializes online/offline network status monitoring
   */
  private initNetworkStatusMonitoring(): void {
    const online$ = fromEvent(window, 'online').pipe(map(() => true));
    const offline$ = fromEvent(window, 'offline').pipe(map(() => false));

    merge(online$, offline$)
      .pipe(distinctUntilChanged())
      .subscribe((status) => {
        this.networkStatus$.next(status);
        this.isOnline.set(status);
      });
  }

  /**
   * Extract error message from a Blob (used for responseType: 'blob') (only for dowload when we user BLOB)
   */
  async asyncProcessBlobError(error: any): Promise<ErrorInfo> {
    if (error.error instanceof Blob) {
      try {
        // Convert Blob in text
        const text = await error.error.text();
        // Parse text in JSON
        const parsed = JSON.parse(text);

        // Reuse logic of handleBackendError with parsed object
        return this.handleBackendError({ ...error, error: parsed });
      } catch (e) {
        return this.processError(error);
      }
    }
    return this.processError(error);
  }
}
