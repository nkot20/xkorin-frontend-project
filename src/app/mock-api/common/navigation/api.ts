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
        private _userService: UserService
    ) {
        // Register Mock API handlers
        this.registerHandlers();
        this._userService.user$.subscribe((value) => {
            this.roles = value.roles;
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
            return [
                200,
                {
                    compact: cloneDeep(this._defaultNavigation),
                    default: cloneDeep(this._defaultNavigation),
                    futuristic: cloneDeep(this._defaultNavigation),
                    horizontal: cloneDeep(this._defaultNavigation),
                },
            ];
        });
    }
    // registerHandlers(): void {
    //     this._fuseMockApiService.onGet('api/common/navigation').reply(() => {
    //         // Vérifier que `this.roles` est bien défini
    //         if (!this.roles) {
    //             console.warn('Roles is undefined or null');
    //             return [200, {}];
    //         }

    //         // Filtrer les navigations en fonction des rôles
    //         this._defaultNavigation.forEach((defaultNavItem) => {
    //             if (
    //                 defaultNavItem.role && // Vérifie que le rôle existe
    //                 this.roles.includes(defaultNavItem.role) // Vérifie si le rôle est inclus
    //             ) {
    //                 this._horizontalNavigation.push(defaultNavItem);
    //                 this._futuristicNavigation.push(defaultNavItem);
    //                 this._compactNavigation.push(defaultNavItem);
    //             }
    //         });

    //         // Filtrer la navigation par défaut
    //         this._defaultNavigation = this._defaultNavigation.filter(
    //             (defaultNavItem) =>
    //                 defaultNavItem.role &&
    //                 this.roles.includes(defaultNavItem.role)
    //         );

    //         // Retourner la réponse
    //         return [
    //             200,
    //             {
    //                 compact: cloneDeep(this._compactNavigation),
    //                 default: cloneDeep(this._defaultNavigation),
    //                 futuristic: cloneDeep(this._futuristicNavigation),
    //                 horizontal: cloneDeep(this._horizontalNavigation),
    //             },
    //         ];
    //     });
    // }
}
