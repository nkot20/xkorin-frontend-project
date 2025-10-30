import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { MaintenanceService } from '../../../core/maintenance/maintenance.service';

@Component({
  selector: 'app-maintenance-page',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './maintenance-page.component.html',
  styleUrls: ['./maintenance-page.component.scss'],
})
export class MaintenancePageComponent implements OnInit, OnDestroy {
  countdown = 30;
  progressWidth = 0;
  isChecking = false;

  private countdownInterval: any;
  private checkInterval: any;

  constructor(private router: Router, private maintenanceService: MaintenanceService) {}

  ngOnInit(): void {
    this.startCountdown();
    this.startProgressBar();

    // Auto-refresh every 30 seconds to check if maintenance is over
    this.checkInterval = setInterval(() => {
      this.checkMaintenanceStatus();
    }, 30000);
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
  }

  /**
   * Start countdown timer
   */
  startCountdown(): void {
    this.countdown = 30;
    this.countdownInterval = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) {
        this.countdown = 30;
      }
    }, 1000);
  }

  /**
   * Start progress bar animation
   */
  startProgressBar(): void {
    this.progressWidth = 0;
    const increment = 100 / 30; // 30 seconds

    setInterval(() => {
      this.progressWidth += increment;
      if (this.progressWidth >= 100) {
        this.progressWidth = 0;
      }
    }, 1000);
  }

  /**
   * Check if maintenance is over by trying to reload the page
   */
  async checkMaintenanceStatus(): Promise<void> {
    this.isChecking = true;
    try {
      await this.maintenanceService.checkMaintenanceStatus();
    } finally {
      setTimeout(() => {
        this.isChecking = false;
      }, 1000);
    }
  }

  /**
   * Manual retry button
   */
  retry(): void {
    this.checkMaintenanceStatus();
  }

  /**
   * Go back to previous page
   */
  async goBack(): Promise<void> {
    await this.checkMaintenanceStatus();
    if (!this.isChecking) {
      this.maintenanceService.exitMaintenanceMode();
    }
  }
}
