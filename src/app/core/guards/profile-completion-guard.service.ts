import { Injectable } from '@angular/core';
import { UserService } from '../user/user.service';
import { BehaviorSubject, Observable, combineLatest, map, of, catchError } from 'rxjs';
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
    const userId = this._userService.userValue?.id;
    if (!userId) return;

    // Get fresh user data from API
    this._userService.getMe(userId).subscribe((response) => {
      // Update user data with fresh data from server
      this._userService.userValue = response.data.user;

      // Get profile completion data
      this._userService.getProfileCompletion(userId).subscribe((profileResponse) => {
        this._profileCompletion$.next(profileResponse.data);
        this.updateProfileCompletionStatus();
      });
    });
  }

  /**
   * Update profile completion status
   */
  private updateProfileCompletionStatus(): void {
    const profileCompletion = this._profileCompletion$.value;
    const user = this._userService.userValue;

    if (!profileCompletion || !user) {
      this._isProfileComplete$.next(false);
      return;
    }

    // Check if profile is complete (completion >= 40%)
    const isProfileComplete = profileCompletion.completionPercentage >= 40;

    // Check if organization is customized (different from user name)
    const orgName = (user as any).organisation?.legalName || '';
    const userName = user.name || '';
    const organizationCustomized = orgName && orgName !== userName;

    // Profile is complete if: completion >= 40% AND organization is customized
    const profileFullyComplete = isProfileComplete && organizationCustomized;

    this._isProfileComplete$.next(profileFullyComplete);
  }

  /**
   * Check if profile is complete for PME users (synchronous version)
   */
  public isPMEProfileComplete(): boolean {
    const user = this._userService.userValue;
    if (!user) return false;

    // Check if user is PME (roles 3 or 4)
    const isPME = user.role?.includes(3) || user.role?.includes(4);
    if (!isPME) return true; // Not PME, so no restriction

    // Check organization directly from user data
    // Note: organization is in user.organisation (with 's') - cast to any to access it
    const orgName = (user as any).organisation?.legalName || '';
    const userName = user.name || '';
    const organizationCustomized = orgName && orgName !== userName;

    // Debug: check values and structure

    // Profile is complete if organization is customized
    // This applies to both first login and subsequent logins
    return organizationCustomized;
  }

  /**
   * Check if profile is complete for Institution users (using localStorage data)
   */
  public isInstitutionProfileCompleteAsync(): Observable<boolean> {
    // Try to get complete user data from localStorage first
    const completeUserData = localStorage.getItem('completeUserData');

    // If no completeUserData exists, check user data from localStorage or API
    if (!completeUserData) {
      // Try to get user data from localStorage first (from sign-in)
      const userJson = localStorage.getItem('user');

      // Check if there's organization data stored separately
      const organizationJson = localStorage.getItem('organization');

      if (userJson) {
        try {
          const user = JSON.parse(userJson);

          // Check if user is Institution (role 5)
          const isInstitution = user.role?.includes(5);
          if (!isInstitution) {
            return of(true); // Not Institution, so no restriction
          }

          // Try to get organization from user.organisation (from sign-in response)
          // The organisation is saved within the user object during sign-in
          let orgName = '';
          if (user.organisation?.legalName) {
            orgName = user.organisation.legalName;
          } else if (user.organization?.legalName) {
            // Fallback: try with 'o' instead of 'ou'
            orgName = user.organization.legalName;
          } else if (organizationJson) {
            // Fallback: try separate localStorage item
            try {
              const organization = JSON.parse(organizationJson);
              orgName = organization?.legalName || '';
            } catch (e) {
              // Failed to parse organization from localStorage
            }
          }

          // If we found organization in user data, use it
          if (orgName) {
            const userName = user.name || '';
            const organizationCustomized = orgName && orgName !== userName;
            return of(organizationCustomized);
          }
          // If no organization found, fall back to API below
        } catch (e) {
          // Failed to parse user data from localStorage
        }
      }

      // Fallback: load from API if no user data in localStorage
      const userId = localStorage.getItem('userId') || this._userService.userValue?.id;

      if (userId) {
        return this._userService.getMe(userId).pipe(
          map((response) => {
            const data = response.data || response;
            const user = data.user;
            const organization = data.organization;

            const isInstitution = user?.role?.includes(5);
            if (!isInstitution) {
              return true; // Not Institution, so no restriction
            }

            const orgName = organization?.legalName || '';
            const userName = user?.name || '';
            const organizationCustomized = orgName && orgName !== userName;

            return organizationCustomized;
          }),
          catchError(() => of(false))
        );
      } else {
        return of(false);
      }
    }

    if (completeUserData) {
      try {
        const data = JSON.parse(completeUserData);
        const user = data.user;

        // Check if user is Institution (role 5)
        const isInstitution = user?.role?.includes(5);
        if (!isInstitution) {
          return of(true); // Not Institution, so no restriction
        }

        // Check organization from the complete data structure
        const orgName = data.organization?.legalName || '';
        const userName = user?.name || '';
        const organizationCustomized = orgName && orgName !== userName;

        return of(organizationCustomized);
      } catch (e) {
        // Failed to parse complete user data from localStorage
      }
    }

    // Fallback: try to get user ID and call API
    const userId = localStorage.getItem('userId') || this._userService.userValue?.id;

    if (!userId) {
      return of(false);
    }

    // Get fresh user data from API
    return this._userService.getMe(userId).pipe(
      map((response) => {
        const data = response.data || response;
        const user = data.user;
        const organization = data.organization;

        // Check if user is Institution (role 5)
        const isInstitution = user?.role?.includes(5);
        if (!isInstitution) {
          return true; // Not Institution, so no restriction
        }

        // Check organization from response structure
        const orgName = organization?.legalName || '';
        const userName = user?.name || '';
        const organizationCustomized = orgName && orgName !== userName;

        return organizationCustomized;
      }),
      catchError(() => of(false))
    );
  }

  /**
   * Check if profile is complete for PME users (using localStorage data)
   */
  public isPMEProfileCompleteAsync(): Observable<boolean> {
    // Try to get complete user data from localStorage first
    const completeUserData = localStorage.getItem('completeUserData');

    // If no completeUserData exists, check user data from localStorage or API
    if (!completeUserData) {
      // Try to get user data from localStorage first (from sign-in)
      const userJson = localStorage.getItem('user');

      if (userJson) {
        try {
          const user = JSON.parse(userJson);

          // Check if user is PME (roles 3 or 4)
          const isPME = user.role?.includes(3) || user.role?.includes(4);
          if (!isPME) {
            return of(true); // Not PME, so no restriction
          }

          // Check organization from user.organisation (from sign-in response)
          const orgName = user.organisation?.legalName || '';
          const userName = user.name || '';
          const organizationCustomized = orgName && orgName !== userName;

          return of(organizationCustomized);
        } catch (e) {
          // Failed to parse user data from localStorage
        }
      }

      // Fallback: load from API if no user data in localStorage
      const userId = localStorage.getItem('userId') || this._userService.userValue?.id;

      if (userId) {
        return this._userService.getMe(userId).pipe(
          map((response) => {
            // Response structure from API is {data: {user: {...}, organization: {...}, ...}}
            // But we need to check if response has data wrapper or not
            const data = response.data || response;
            const user = data.user;
            const organization = data.organization;

            const isPME = user?.role?.includes(3) || user?.role?.includes(4);
            if (!isPME) {
              return true; // Not PME, so no restriction
            }

            const orgName = organization?.legalName || '';
            const userName = user?.name || '';
            const organizationCustomized = orgName && orgName !== userName;

            return organizationCustomized;
          }),
          catchError(() => of(false))
        );
      } else {
        return of(false);
      }
    }

    if (completeUserData) {
      try {
        const data = JSON.parse(completeUserData);
        const user = data.user;

        // Check if user is PME (roles 3 or 4)
        const isPME = user.role?.includes(3) || user.role?.includes(4);
        if (!isPME) {
          return of(true); // Not PME, so no restriction
        }

        // Check organization from the complete data structure
        const orgName = data.organization?.legalName || '';
        const userName = user.name || '';
        const organizationCustomized = orgName && orgName !== userName;

        return of(organizationCustomized);
      } catch (e) {
        // Failed to parse complete user data from localStorage
      }
    }

    // Fallback: try to get user ID and call API
    const userId = localStorage.getItem('userId') || this._userService.userValue?.id;

    if (!userId) {
      return of(false);
    }

    // Get fresh user data from API
    return this._userService.getMe(userId).pipe(
      map((response) => {
        // Response structure from API is {data: {user: {...}, organization: {...}, ...}}
        // But we need to check if response has data wrapper or not
        const data = response.data || response;
        const user = data.user;
        const organization = data.organization;

        // Check if user is PME (roles 3 or 4)
        const isPME = user?.role?.includes(3) || user?.role?.includes(4);
        if (!isPME) {
          return true; // Not PME, so no restriction
        }

        // Check organization from response structure
        const orgName = organization?.legalName || '';
        const userName = user?.name || '';
        const organizationCustomized = orgName && orgName !== userName;

        return organizationCustomized;
      }),
      catchError(() => of(false))
    );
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

  /**
   * Force refresh user data from API
   */
  public refreshUserData(): void {
    const userId = this._userService.userValue?.id;
    if (!userId) return;

    // Get fresh user data from API
    this._userService.getMe(userId).subscribe((response) => {
      // Update user data with fresh data from server
      this._userService.userValue = response.data.user;

      // Update localStorage with fresh data
      localStorage.setItem('user', JSON.stringify(response.data.user));

      // Refresh profile completion
      this.refreshProfileCompletion();
    });
  }
}
