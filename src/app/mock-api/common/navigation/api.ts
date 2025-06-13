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
    private readonly _compactNavigation: FuseNavigationItem[] =
        compactNavigation;
    private _defaultNavigation: FuseNavigationItem[] = defaultNavigation;
    private readonly _futuristicNavigation: FuseNavigationItem[] =
        futuristicNavigation;
    private readonly _horizontalNavigation: FuseNavigationItem[] =
        horizontalNavigation;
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
        this._userService.user$.subscribe((value) => {
            this.roles = value.role;
        });
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Register Mock API handlers
     */

    registerHandlers(): void {
        this._fuseMockApiService.onGet('api/common/navigation').reply(() => {
            // Verify that `this.roles` is defined
            if (!this.roles) {
                console.warn('Roles is undefined or null');
                return [200, {}];
            }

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
            this._defaultNavigation = this._defaultNavigation.filter(
                (defaultNavItem) =>
                    defaultNavItem.role &&
                    this.roles.includes(defaultNavItem.role) &&
                    (!defaultNavItem.featureFlag ||
                        this._featureFlagsService.isEnabled(
                            defaultNavItem.featureFlag
                        ))
            );

            // Return the response
            return [
                200,
                {
                    compact: cloneDeep(this._compactNavigation),
                    default: cloneDeep(this._defaultNavigation),
                    futuristic: cloneDeep(this._futuristicNavigation),
                    horizontal: cloneDeep(this._horizontalNavigation),
                },
            ];
        });
    }
}
