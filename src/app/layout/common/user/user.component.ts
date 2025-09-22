import { BooleanInput } from '@angular/cdk/coercion';
import { NgClass, NgIf } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  OnDestroy,
  OnInit,
  ViewEncapsulation,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';
import { UserService } from 'app/core/user/user.service';
import { User } from 'app/core/user/user.types';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'user',
  templateUrl: './user.component.html',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  exportAs: 'user',
  standalone: true,
  imports: [MatButtonModule, MatMenuModule, NgIf, MatIconModule, NgClass, MatDividerModule],
})
export class UserComponent implements OnInit, OnDestroy {
  /* eslint-disable @typescript-eslint/naming-convention */
  static ngAcceptInputType_showAvatar: BooleanInput;
  /* eslint-enable @typescript-eslint/naming-convention */

  @Input() showAvatar: boolean = true;
  user: User;

  private _unsubscribeAll: Subject<any> = new Subject<any>();

  /**
   * Constructor
   */
  constructor(
    private _changeDetectorRef: ChangeDetectorRef,
    private _router: Router,
    private _userService: UserService,
    private _authService: AuthService
  ) {}

  // -----------------------------------------------------------------------------------------------------
  // @ Lifecycle hooks
  // -----------------------------------------------------------------------------------------------------

  /**
   * On init
   */
  ngOnInit(): void {
    // Subscribe to user changes
    this._userService.user$.pipe(takeUntil(this._unsubscribeAll)).subscribe((user: User) => {
      console.log('UserComponent: User received:', user);
      console.log('UserComponent: Current this.user before update:', this.user);

      this.user = user;
      console.log('UserComponent: User set to:', this.user);

      // Force change detection
      this._changeDetectorRef.markForCheck();
      this._changeDetectorRef.detectChanges();
      console.log('UserComponent: markForCheck and detectChanges called');

      // Force another detection after a short delay
      setTimeout(() => {
        this._changeDetectorRef.markForCheck();
        this._changeDetectorRef.detectChanges();
        console.log('UserComponent: delayed markForCheck and detectChanges called');
      }, 0);
    });
  }

  /**
   * On destroy
   */
  ngOnDestroy(): void {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * Update the user status
   *
   * @param status
   */
  updateUserStatus(status: string): void {
    // Return if user is not available
    if (!this.user) {
      return;
    }

    // Update the user
    /* this._userService.update({
            ...this.user,
            status,
        }).subscribe();*/
  }

  /**
   * Sign out
   */
  signOut(): void {
    // Call the auth service signOut method
    this._authService.signOut().subscribe({
      next: () => {
        // Navigate to sign-out page after successful logout
        this._router.navigate(['/sign-out']);
      },
      error: (error) => {
        console.error('Sign out error:', error);
        // Still navigate to sign-out page even if there's an error
        this._router.navigate(['/sign-out']);
      },
    });
  }

  dashboard(): void {
    this._router.navigate(['dashboards/sme']);
  }

  programs(): void {
    this._router.navigate(['dashboards/programs']);
  }

  profile(): void {
    this._router.navigate(['/profile']);
  }
  /**
   * settings
   * [routerLink]="'/pages/profile'"
   */
  settings(): void {
    this._router.navigate(['/settings']);
  }
}
