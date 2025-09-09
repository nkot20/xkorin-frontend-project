import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import {
  Group2DashboardService,
  Group2DashboardState,
} from 'app/core/dasboards/group2-dashboard/group2-dashboard.service';
import { PageErrorComponent } from 'app/modules/shared/page-error/page-error.component';
import { Observable } from 'rxjs';
import { AuthService } from 'app/core/auth/auth.service';
import { User } from 'app/core/user/user.types';
import { StatCardComponent } from 'app/modules/shared/stat-card/stat-card.component';

@Component({
  selector: 'app-group2-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    MatIconModule,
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
    private _router: Router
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
}
