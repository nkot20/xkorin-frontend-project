import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, Observable, of } from 'rxjs';
import { FeatureFlag } from './feature-flags.types';

@Injectable({
    providedIn: 'root',
})
export class FeatureFlagsService {
    private readonly _featureFlags = new BehaviorSubject<
        Record<string, boolean>
    >({});
    private readonly _loading = new BehaviorSubject<boolean>(false);

    // MOCK DATA - TO BE REPLACED BY THE API LATER
    private mockFlags: FeatureFlag[] = [
        {
            id: '1',
            name: 'PROJECT_LIST',
            enabled: true,
            description: 'show project list',
        },
        {
            id: '2',
            name: 'PROJECT_CREATION',
            enabled: true,
            description: 'Create a new project',
        },
        {
            id: '3',
            name: 'PROJECT_DETAILS',
            enabled: true,
            description: 'Consult project detail',
        },
        {
            id: '4',
            name: 'PROJECT_ASSESSMENT',
            enabled: true,
            description: 'Assess a project',
        },
        {
            id: '5',
            name: 'PROJECT_ASSESSMENT_RENEWAL',
            enabled: false,
            description: 'Renew a project assessment',
        },

        {
            id: '6',
            name: 'PROJECT_CONTINUE_ASSESSMENT',
            enabled: false,
            description: 'Continue a project assessment',
        },

        // for sign

        {
            id: '7',
            name: 'OTHER_AUTH_OPTION',
            enabled: false,
            description: 'Other authentification option',
        },
    ];

    constructor(private http: HttpClient) {
        this.loadFeatureFlags();
    }

    /**
     * Load feature flags from the API (currently mock)
     */
    private loadFeatureFlags(): void {
        this._loading.next(true);

        // API CALL MOCK
        of(this.mockFlags)
            .pipe(
                map((flags) => {
                    const flagsMap: Record<string, boolean> = {};
                    flags.forEach((flag) => {
                        flagsMap[flag.name] = flag.enabled;
                    });
                    return flagsMap;
                }),
                catchError(() => of({}))
            )
            .subscribe((flags) => {
                this._featureFlags.next(flags);
                this._loading.next(false);
            });
    }

    /**
     * Check if a feature flag is enabled
     * @param flagName Name of the flag to check
     * @returns true if the flag is enabled, false otherwise
     */
    isEnabled(flagName: string): boolean {
        const flags = this._featureFlags.getValue();
        return flags[flagName] === true;
    }

    /**
     * Observable to react to changes in a specific flag
     * @param flagName Name of the flag to observe
     * @returns Observable<boolean>
     */
    isEnabled$(flagName: string): Observable<boolean> {
        return this._featureFlags
            .asObservable()
            .pipe(map((flags) => flags[flagName] === true));
    }

    /**
     * Observable for the loading state
     */
    get loading$(): Observable<boolean> {
        return this._loading.asObservable();
    }

    /**
     * Method to force the reloading of flags (useful for tests)
     */
    refresh(): void {
        this.loadFeatureFlags();
    }

    /**
     * Method to update a flag locally (for tests)
     * To be deleted when the admin API is available
     * FEATURE FLAG ADDED----------------------------
     */
    setFlagForTesting(flagName: string, enabled: boolean): void {
        const currentFlags = this._featureFlags.getValue();
        this._featureFlags.next({
            ...currentFlags,
            [flagName]: enabled,
        });
    }
}
