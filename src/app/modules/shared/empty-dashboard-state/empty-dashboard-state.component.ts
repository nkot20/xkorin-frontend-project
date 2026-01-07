import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { UserService } from 'app/core/user/user.service';
import { User } from 'app/core/user/user.types';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-empty-dashboard-state',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './empty-dashboard-state.component.html',
})
export class EmptyDashboardStateComponent implements OnInit, OnDestroy {
  @Input() title?: string;
  @Input() description?: string;
  @Input() primaryButtonText?: string;
  @Input() secondaryButtonText?: string;
  @Input() showSecondaryButton = true;
  @Input() showProgress = false;
  @Input() progressPercentage = 0;

  @Output() primaryAction = new EventEmitter<void>();
  @Output() secondaryAction = new EventEmitter<void>();

  user: User | null = null;
  private _unsubscribeAll: Subject<any> = new Subject<any>();

  constructor(private _router: Router, private _userService: UserService) {}

  ngOnInit(): void {
    // Subscribe to user data
    this._userService.user$.pipe(takeUntil(this._unsubscribeAll)).subscribe((user: User) => {
      this.user = user;
    });
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  onPrimaryAction(): void {
    this.primaryAction.emit();
  }

  onSecondaryAction(): void {
    this.secondaryAction.emit();
  }

  /**
   * Get user's first name for personalized greeting
   */
  getUserFirstName(): string {
    if (!this.user?.name) return '';
    return this.user.name.split(' ')[0];
  }

  /**
   * Get description text based on user role
   */
  getDescriptionText(): string {
    if (!this.user?.role || !Array.isArray(this.user.role)) {
      return 'Complete your profile to unlock personalized insights and start exploring your dashboard.';
    }

    const roles = this.user.role;

    // Role 3: Resource seeker
    if (roles.includes(3)) {
      return "Complete your profile to streamline your program applications with pre-filled information. Add your organization details if you have one, or your organization will be yourself if you're an individual.";
    }

    // Role 4: Resource seeker (alternative)
    if (roles.includes(4)) {
      return "Complete your profile to streamline your program applications with pre-filled information. Add your organization details if you have one, or your organization will be yourself if you're an individual.";
    }

    // Role 5: Institution
    if (roles.includes(5)) {
      return 'Complete your institution profile to create and manage programs, track impact, and connect with resource seekers.';
    }

    // Role 8: Jury
    if (roles.includes(8)) {
      return 'Complete your profile to access evaluation tools and participate in program assessments.';
    }

    // Role 9:  stakeholder (we can consider that the profile of stackeholder is completed)
    if (roles.includes(9)) {
      return 'Following your invitation, your coordinator workspace is now fully activated. You are all set to track program progress and manage participant certificates.';
    }

    // Default fallback
    return 'Complete your profile to unlock personalized insights and start exploring your dashboard.';
  }

  // ---------------------------------------------
  // Profile completion color helpers (same logic as dashboards)
  // ---------------------------------------------
  public getProgressBarColor(percentage: number): string {
    if (percentage < 30) return '#EF4444'; // red-500
    if (percentage < 60) return '#F59E0B'; // amber-500
    if (percentage < 80) return '#3B82F6'; // blue-500
    return '#10B981'; // green-500
  }

  public getProgressBarBgColor(percentage: number): string {
    if (percentage < 30) return '#FEE2E2'; // red-100
    if (percentage < 60) return '#FEF3C7'; // amber-100
    if (percentage < 80) return '#DBEAFE'; // blue-100
    return '#D1FAE5'; // green-100
  }
}
