import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ErrorHandlingService } from '../../core/error/error-handling.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class MaintenanceService {
  private isMaintenanceMode = false;

  constructor(private router: Router, private errorHandlingService: ErrorHandlingService) {}

  /**
   * Check if the application is in maintenance mode
   */
  isInMaintenanceMode(): boolean {
    return this.isMaintenanceMode;
  }

  /**
   * Handle 502 error and redirect to maintenance page
   */
  handleMaintenanceError(error: any): void {
    const errorInfo = this.errorHandlingService.processError(error);

    if (errorInfo.isMaintenance) {
      this.isMaintenanceMode = true;
      this.redirectToMaintenancePage();
    }
  }

  /**
   * Redirect to maintenance page
   */
  private redirectToMaintenancePage(): void {
    const currentUrl = this.router.url;
    if (currentUrl !== '/maintenance') {
      sessionStorage.setItem('preMaintenanceUrl', currentUrl);
    }
    this.router.navigate(['/maintenance']);
  }

  /**
   * Exit maintenance mode and return to previous page
   */
  exitMaintenanceMode(): void {
    this.isMaintenanceMode = false;

    const preMaintenanceUrl = sessionStorage.getItem('preMaintenanceUrl');
    if (preMaintenanceUrl) {
      sessionStorage.removeItem('preMaintenanceUrl');
      this.router.navigateByUrl(preMaintenanceUrl);
    } else {
      this.router.navigate(['/']);
    }
  }

  /**
   * Check if maintenance is over by making a test request
   */
  async checkMaintenanceStatus(): Promise<boolean> {
    try {
      const storedUserId = localStorage.getItem('userId') || sessionStorage.getItem('userId');

      if (!storedUserId) {
        this.exitMaintenanceMode();
        return true;
      }

      // Use get me endpoint to check if we always have 502 error (we can use an other endpoint if we want)
      const response = await fetch(`${environment.api}user/me/${storedUserId}`, {
        method: 'GET',
        cache: 'no-cache',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        this.exitMaintenanceMode();
        return true;
      }

      if (response.status === 502) {
        return false;
      }

      // Server responds (even with error) = no maintenance
      if (response.status >= 400 && response.status < 600) {
        this.exitMaintenanceMode();
        return true;
      }

      return false;
    } catch (error) {
      return false;
    }
  }
}
