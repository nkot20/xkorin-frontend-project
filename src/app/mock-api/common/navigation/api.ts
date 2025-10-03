import { Injectable } from '@angular/core';
import { FuseNavigationItem } from '@fuse/components/navigation';
import { FuseMockApiService } from '@fuse/lib/mock-api';
import {
  compactNavigation,
  defaultNavigation,
  futuristicNavigation,
  horizontalNavigation,
} from 'app/mock-api/common/navigation/data';
import { cloneDeep } from 'lodash-es';
import { UserService } from '../../../core/user/user.service';
import { FeatureFlagsService } from 'app/core/feature-flags/feature-flags.service';

@Injectable({ providedIn: 'root' })
export class NavigationMockApi {
  private _compactNavigation: FuseNavigationItem[] = compactNavigation;
  private _defaultNavigation: FuseNavigationItem[] = defaultNavigation;
  private _futuristicNavigation: FuseNavigationItem[] = futuristicNavigation;
  private _horizontalNavigation: FuseNavigationItem[] = horizontalNavigation;
  private roles: number[];

  /**
   * Constructor
   */
  constructor(
    private _fuseMockApiService: FuseMockApiService,
    private _userService: UserService,
    private _featureFlagsService: FeatureFlagsService
  ) {
    // Register Mock API handlers
    this.registerHandlers();

    const storedRole = localStorage.getItem('role');

    if (storedRole) {
      this.roles = storedRole.split(',').map(Number);
    }
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * Register Mock API handlers
   */

  registerHandlers(): void {
    this._fuseMockApiService.onGet('api/common/navigation').reply(() => {
      // Get fresh roles from localStorage on each request
      const storedRole = localStorage.getItem('role');
      if (storedRole) {
        this.roles = storedRole.split(',').map(Number);
      }

      // Verify that `this.roles` is defined
      if (!this.roles) {
        return [200, {}];
      }

      // Clear navigation arrays to avoid duplicates
      this._horizontalNavigation = [];
      this._futuristicNavigation = [];
      this._compactNavigation = [];

      // Filter navigations based on roles
      this._defaultNavigation.forEach((defaultNavItem) => {
        if (
          defaultNavItem.role && // Check that the role exists
          this.roles.includes(defaultNavItem.role) // Check if the role is included
        ) {
          this._horizontalNavigation.push(defaultNavItem);
          this._futuristicNavigation.push(defaultNavItem);
          this._compactNavigation.push(defaultNavItem);
        }
      });

      // Filter default navigation with feature flag and role
      const filteredDefaultNavigation = this._defaultNavigation.filter(
        (defaultNavItem) =>
          defaultNavItem.role &&
          this.roles.includes(defaultNavItem.role) &&
          (!defaultNavItem.featureFlag ||
            this._featureFlagsService.isEnabled(defaultNavItem.featureFlag))
      );

      // Return the response
      return [
        200,
        {
          compact: cloneDeep(this._compactNavigation),
          default: cloneDeep(filteredDefaultNavigation),
          futuristic: cloneDeep(this._futuristicNavigation),
          horizontal: cloneDeep(this._horizontalNavigation),
        },
      ];
    });
  }
}
