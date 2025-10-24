import { Injectable } from '@angular/core';
import { UserService } from '../user/user.service';
import { BehaviorSubject, Observable, combineLatest, map } from 'rxjs';
import { ProfileCompletionData } from '../user/user.types';

@Injectable({
  providedIn: 'root',
})
export class ProfileCompletionGuardService {
  private _isProfileComplete$ = new BehaviorSubject<boolean>(false);
  private _profileCompletion$ = new BehaviorSubject<ProfileCompletionData | null>(null);

  constructor(private _userService: UserService) {
    this.loadProfileCompletion();
  }

  /**
   * Load profile completion data
   */
  private loadProfileCompletion(): void {
    const userId = this._userService.user?.id;
    if (!userId) return;

    this._userService.getProfileCompletion(userId).subscribe((response) => {
      this._profileCompletion$.next(response.data);
      this.updateProfileCompletionStatus();
    });
  }

  /**
   * Update profile completion status
   */
  private updateProfileCompletionStatus(): void {
    const profileCompletion = this._profileCompletion$.value;
    const user = this._userService.user;

    if (!profileCompletion || !user) {
      this._isProfileComplete$.next(false);
      return;
    }

    // Check if profile is complete (completion >= 40%)
    const isProfileComplete = profileCompletion.completionPercentage >= 40;

    // Check if organization is customized (different from user name)
    const orgName = user.organization?.name || '';
    const userName = user.name || '';
    const organizationCustomized = orgName && orgName !== userName;

    // Profile is complete if: completion >= 40% AND organization is customized
    const profileFullyComplete = isProfileComplete && organizationCustomized;

    this._isProfileComplete$.next(profileFullyComplete);
  }

  /**
   * Check if profile is complete for PME users
   */
  public isPMEProfileComplete(): boolean {
    const user = this._userService.user;
    if (!user) return false;

    // Check if user is PME (roles 3 or 4)
    const isPME = user.role?.includes(3) || user.role?.includes(4);
    if (!isPME) return true; // Not PME, so no restriction

    return this._isProfileComplete$.value;
  }

  /**
   * Get profile completion status as observable
   */
  public get isProfileComplete$(): Observable<boolean> {
    return this._isProfileComplete$.asObservable();
  }

  /**
   * Get profile completion data as observable
   */
  public get profileCompletion$(): Observable<ProfileCompletionData | null> {
    return this._profileCompletion$.asObservable();
  }

  /**
   * Refresh profile completion data
   */
  public refreshProfileCompletion(): void {
    this.loadProfileCompletion();
  }
}
