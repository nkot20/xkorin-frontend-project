// application-list.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
    Observable,
    BehaviorSubject,
    combineLatest,
    map,
    Subscription,
} from 'rxjs';
import { ProgramSmeService } from 'app/core/program-sme/program-sme.service';
import { Router } from '@angular/router';
import { Candidature } from 'app/core/program-application/program-application.types';
import { TabService } from 'app/core/tab/tab.service';
import { AuthService } from 'app/core/auth/auth.service';
import {
    EmptyStateComponent,
    EmptyStateButton,
} from 'app/modules/shared/empty-state';

@Component({
    selector: 'app-application-list',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatTabsModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatSelectModule,
        MatButtonModule,
        MatProgressBarModule,
        MatChipsModule,
        MatProgressSpinnerModule,
        EmptyStateComponent,
    ],
    templateUrl: './application-list.component.html',
    styleUrls: ['./application-list.component.scss'],
})
export class ApplicationListComponent implements OnInit {
    candidatures$: Observable<Candidature[]>;
    filteredCandidatures$: Observable<Candidature[]>;
    selectedStatus: string = 'All Statuses';
    selectedDate: string = 'All Date';
    searchText: string = '';

    private tabIndicatorSubscription: Subscription;

    // Array for skeleton loader
    skeletonArray = Array(3).fill(0);

    // Subject for filtering
    private searchTextSubject = new BehaviorSubject<string>('');
    private statusFilterSubject = new BehaviorSubject<string>('All Statuses');
    private dateFilterSubject = new BehaviorSubject<string>('All Date');

    // Filtet options
    statusOptions: string[] = [
        'All Statuses',
        'in_progress',
        'completed',
        'pending',
    ];
    dateOptions: string[] = [
        'All Date',
        'Today',
        'This Week',
        'This Month',
        'This Year',
    ];

    // Loading state
    loading$: Observable<boolean>;
    error$: Observable<string | null>;

    // Empty state configuration
    emptyStateConfig = {
        title: 'No Applications Found',
        description:
            "You haven't applied to any programs yet. Browse through available open programs and submit your applications to start tracking your progress here.",
        illustration:
            'assets/images/illustration/empty-state-illustration 1.svg',
        illustrationAlt: 'No applications illustration',
        button: {
            text: 'Browse Open Programs',
            icon: 'search',
            enabled: true,
        } as EmptyStateButton,
    };

    // Empty search state configuration
    emptySearchConfig = {
        title: 'No Applications Match Your Search',
        description:
            "Try adjusting your search criteria or filters to find the applications you're looking for.",
        illustration:
            'assets/images/illustration/empty-state-illustration 1.svg',
        illustrationAlt: 'No search results illustration',
    };

    constructor(
        private programSmeService: ProgramSmeService,
        private router: Router,
        private tabService: TabService,
        private authService: AuthService
    ) {}

    ngOnInit(): void {
        // Fetch state
        this.loading$ = this.programSmeService.candidatureState$.pipe(
            map((state) => state.loading)
        );

        this.error$ = this.programSmeService.candidatureState$.pipe(
            map((state) => state.error)
        );

        // Fetch candidature
        this.candidatures$ = this.programSmeService.candidatureState$.pipe(
            map((state) => state.candidatures)
        );

        // Filter config
        this.setupFiltering();

        // Load data
        this.loadCandidatures();

        // Hide tab indicator when component is loaded
        this.tabIndicatorSubscription = this.tabService.tabIndicator$.subscribe(
            (indicator) => {
                if (indicator) {
                    // Hide indicator after component is displayed
                    setTimeout(() => {
                        this.tabService.hideTabIndicator();
                    }, 1000);
                }
            }
        );
    }

    ngOnDestroy(): void {
        // Clean up subscription
        if (this.tabIndicatorSubscription) {
            this.tabIndicatorSubscription.unsubscribe();
        }
    }

    // getter usagerId
    get currentUsagerId(): string {
        return this.authService.usagerId;
    }

    loadCandidatures(): void {
        // load candidature
        this.programSmeService.getUserCandidatures(this.currentUsagerId);
    }

    setupFiltering(): void {
        // Combine filters and applications
        this.filteredCandidatures$ = combineLatest([
            this.candidatures$,
            this.searchTextSubject,
            this.statusFilterSubject,
            this.dateFilterSubject,
        ]).pipe(
            map(([candidatures, searchText, statusFilter, dateFilter]) => {
                return candidatures.filter((candidature) => {
                    // Filter by search text
                    const matchesSearch =
                        searchText === '' ||
                        candidature.program.name
                            .toLowerCase()
                            .includes(searchText.toLowerCase()) ||
                        candidature.project.title
                            .toLowerCase()
                            .includes(searchText.toLowerCase()) ||
                        candidature.program.name
                            .toLowerCase()
                            .includes(searchText.toLowerCase());

                    // Filter by statuse
                    const matchesStatus =
                        statusFilter === 'All Statuses' ||
                        candidature.currentPhase?.status === statusFilter;

                    // Filter by date
                    const matchesDate = this.applyDateFilter(
                        candidature,
                        dateFilter
                    );

                    return matchesSearch && matchesStatus && matchesDate;
                });
            })
        );
    }

    filterCandidatures(): void {
        // Update filter topics
        this.searchTextSubject.next(this.searchText);
        this.statusFilterSubject.next(this.selectedStatus);
        this.dateFilterSubject.next(this.selectedDate);
    }

    applyDateFilter(candidature: Candidature, dateFilter: string): boolean {
        if (dateFilter === 'All Date') return true;

        const now = new Date();
        const candidatureDate = new Date(candidature.project.createdAt);

        switch (dateFilter) {
            case 'Today':
                return candidatureDate.toDateString() === now.toDateString();
            case 'This Week':
                const weekStart = new Date(now);
                weekStart.setDate(now.getDate() - now.getDay());
                return candidatureDate >= weekStart;
            case 'This Month':
                return (
                    candidatureDate.getMonth() === now.getMonth() &&
                    candidatureDate.getFullYear() === now.getFullYear()
                );
            case 'This Year':
                return candidatureDate.getFullYear() === now.getFullYear();
            default:
                return true;
        }
    }

    viewDetails(applicationId: string): void {
        this.tabService.setActiveTab('my-candidatures');
        this.router.navigate(['application/detail', applicationId]);
    }

    getProgressColor(candidature: Candidature): string {
        // Approximate calculation of progression based on phase
        const progression = this.calculateProgression(candidature);

        if (progression < 33) return '#F97316'; // orange-500
        if (progression < 66) return '#3B82F6'; // blue-500
        return '#10B981'; // green-500
    }

    calculateProgression(candidature: Candidature): number {
        // determine progression based on phase
        if (!candidature.currentPhase) return 10;

        switch (candidature.currentPhase.name) {
            case 'Pre Financing Support':
                return 25;
            case 'Financing Support':
                return 50;
            case 'Post Financing Support':
                return 75;
            default:
                return 10;
        }
    }

    // Format the financial amount
    formatAmount(amount: number): string {
        return new Intl.NumberFormat('fr-FR').format(amount) + ' XAF';
    }

    // Format the date
    formatDate(dateString: string): string {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    }

    getStatusClass(status: string | undefined): string {
        if (!status) return 'bg-gray-100 text-gray-700';

        switch (status) {
            case 'in_progress':
                return 'bg-amber-100 text-amber-700';
            case 'completed':
                return 'bg-green-100 text-green-700';
            case 'pending':
                return 'bg-blue-100 text-blue-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    }

    /**
     * Check if any filters are applied
     */
    get hasActiveFilters(): boolean {
        return (
            this.searchText.trim() !== '' ||
            this.selectedStatus !== 'All Statuses' ||
            this.selectedDate !== 'All Date'
        );
    }

    /**
     * Handle empty state button click - navigate to open programs list
     */
    onEmptyStateButtonClick(): void {
        // Set the active tab to 'open-programs' before navigation
        this.tabService.setActiveTab('open-programs');
        // Navigate to the list of open programs where users can apply
        // Using the correct route for SME program list
        this.router.navigate(['/program/list']);
    }

    /**
     * Clear all filters
     */
    clearFilters(): void {
        this.searchText = '';
        this.selectedStatus = 'All Statuses';
        this.selectedDate = 'All Date';
        this.filterCandidatures();
    }
}
