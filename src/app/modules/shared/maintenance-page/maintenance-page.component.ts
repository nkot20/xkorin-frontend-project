import { Component, OnInit } from '@angular/core';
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
export class MaintenancePageComponent implements OnInit {
  constructor(private router: Router, private maintenanceService: MaintenanceService) {}

  ngOnInit(): void {
    // Auto-refresh every 30 seconds to check if maintenance is over
    setInterval(() => {
      this.checkMaintenanceStatus();
    }, 30000);
  }

  /**
   * Check if maintenance is over by trying to reload the page
   */
  checkMaintenanceStatus(): void {
    this.maintenanceService.checkMaintenanceStatus();
  }

  /**
   * Manual retry button
   */
  retry(): void {
    this.maintenanceService.checkMaintenanceStatus();
  }

  /**
   * Go back to previous page
   */
  goBack(): void {
    this.maintenanceService.exitMaintenanceMode();
  }
}
