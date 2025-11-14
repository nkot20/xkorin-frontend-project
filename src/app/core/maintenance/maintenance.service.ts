import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ErrorHandlingService, ErrorInfo } from '../../core/error/error-handling.service';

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
    // Store current URL to return after maintenance
    const currentUrl = this.router.url;
    if (currentUrl !== '/maintenance') {
      sessionStorage.setItem('preMaintenanceUrl', currentUrl);
    }

    // Navigate to maintenance page
    this.router.navigate(['/maintenance']);
  }

  /**
   * Exit maintenance mode and return to previous page
   */
  exitMaintenanceMode(): void {
    this.isMaintenanceMode = false;

    // Try to return to previous page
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
      // Make a simple request to check if the server is back online
      const response = await fetch('/api/health', {
        method: 'HEAD',
        cache: 'no-cache',
      });

      if (response.ok) {
        this.exitMaintenanceMode();
        return true;
      }
    } catch (error) {
      // Server still down
    }

    return false;
  }
}
