import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { FeatureFlagsService } from './feature-flags.service';
@Injectable({
    providedIn: 'root',
})
export class FeatureFlagGuard implements CanActivate {
    constructor(
        private featureFlagsService: FeatureFlagsService,
        private router: Router
    ) {}

    canActivate(route: ActivatedRouteSnapshot): boolean {
        const requiredFlag = route.data['featureFlag'];

        if (!requiredFlag) {
            // If no flag is specified, allow access
            return true;
        }

        const isEnabled = this.featureFlagsService.isEnabled(requiredFlag);

        if (!isEnabled) {
            // Redirect to a 404 page or dashboard if the flag is disabled
            this.router.navigate(['/dashboards/sme']);
            return false;
        }

        return true;
    }
}
