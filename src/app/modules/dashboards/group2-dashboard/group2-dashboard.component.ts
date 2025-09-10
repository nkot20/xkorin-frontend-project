import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  Group2DashboardService,
  Group2DashboardState,
} from 'app/core/dasboards/group2-dashboard/group2-dashboard.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { Observable } from 'rxjs';
import { AuthService } from 'app/core/auth/auth.service';
import { User } from 'app/core/user/user.types';
import { StatCardComponent } from 'app/modules/shared/stat-card/stat-card.component';
import { TabService } from 'app/core/tab/tab.service';

@Component({
  selector: 'app-group2-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatTooltipModule,
    PageErrorComponent,
    StatCardComponent,
  ],
  templateUrl: './group2-dashboard.component.html',
})
export class Group2DashboardComponent implements OnInit {
  public state$: Observable<Group2DashboardState>;
  public user: User | null = null;

  constructor(
    private _group2DashboardService: Group2DashboardService,
    private _authService: AuthService,
    private _router: Router,
    private _tabService: TabService
  ) {
    this.state$ = this._group2DashboardService.state$;
  }

  ngOnInit(): void {
    // Get the user information from AuthService
    this.user = this._authService.user;

    // Trigger the data load for the dashboard
    this._group2DashboardService.loadAllDashboardData();
  }

  // Method for the retry button in the error component
  retryLoad(): void {
    this._group2DashboardService.loadAllDashboardData();
  }

  // Method to navigate to open programs list
  navigateToOpenPrograms(): void {
    this._router.navigate(['program/list']);
  }

  // Method to navigate to applications list
  navigateToApplications(): void {
    // Ensure the Program List opens on the "My Applications" tab
    this._tabService.setActiveTab('my-candidatures');
    this._tabService.showTabIndicator();
    this._router.navigate(['program/list']);
  }

  // Chart helpers

  // Compute an adaptive step for the Y axis
  getOptimalYAxisStep(maxValue: number): number {
    if (maxValue <= 0) return 1;

    // Determine an appropriate step based on the max value
    if (maxValue <= 10) return 1;
    if (maxValue <= 20) return 2;
    if (maxValue <= 50) return 5;
    if (maxValue <= 100) return 10;
    if (maxValue <= 200) return 20;
    if (maxValue <= 500) return 50;
    if (maxValue <= 1000) return 100;

    // For very large values, use powers of 10
    const magnitude = Math.pow(10, Math.floor(Math.log10(maxValue)));
    const normalizedMax = maxValue / magnitude;

    if (normalizedMax <= 2) return magnitude / 5;
    if (normalizedMax <= 5) return magnitude / 2;
    return magnitude;
  }

  // Compute the top value for the Y axis
  getYAxisMax(maxValue: number): number {
    const step = this.getOptimalYAxisStep(maxValue);
    return Math.ceil(maxValue / step) * step;
  }

  // Generate Y-axis ticks
  getYAxisTicks(maxValue: number): number[] {
    const step = this.getOptimalYAxisStep(maxValue);
    const yMax = this.getYAxisMax(maxValue);
    const ticks: number[] = [];

    for (let i = 0; i <= yMax; i += step) {
      ticks.push(i);
    }

    return ticks;
  }

  // Ticks in descending order for display
  getYAxisTicksDescending(maxValue: number): number[] {
    return this.getYAxisTicks(maxValue).reverse();
  }

  trackByPhase(index: number, phase: any): any {
    return phase.name;
  }

  getPhaseYAxisTop(maxValue: number): number {
    const minTop = 4;
    const targetTicks = 8; // aim ~8 segments
    const top = Math.max(minTop, Math.ceil(maxValue));
    const step = Math.max(1, Math.ceil(top / targetTicks));
    return step * targetTicks;
  }

  getPhaseYAxisTicks(maxValue: number): number[] {
    const top = this.getPhaseYAxisTop(maxValue);
    const targetTicks = 8;
    const step = Math.max(1, Math.ceil(top / targetTicks));
    const ticks: number[] = [];
    for (let v = 0; v <= top; v += step) {
      ticks.push(v);
    }
    return ticks;
  }

  getPhaseYAxisTicksDescending(maxValue: number): number[] {
    return this.getPhaseYAxisTicks(maxValue).slice().reverse();
  }

  formatTwo(n: number | null | undefined): string {
    const v = Number(n ?? 0);
    return v.toString().padStart(2, '0');
  }
}
