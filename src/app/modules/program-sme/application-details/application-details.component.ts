import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProgramSmeService } from 'app/core/program-sme/program-sme.service';
import { CandidatureDetail } from 'app/core/program-application/program-application.types';
import { TabService } from 'app/core/tab/tab.service';

@Component({
    selector: 'app-application-details',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        MatProgressSpinnerModule,
        MatIconModule,
        MatButtonModule,
        MatTabsModule,
        MatCardModule,
        MatDividerModule,
        MatChipsModule,
    ],
    templateUrl: './application-details.component.html',
    styleUrls: ['./application-details.component.scss'],
})
export class ApplicationDetailsComponent implements OnInit, OnDestroy {
    applicationId: string | null = null;
    candidatureDetail: CandidatureDetail | null = null;
    loading = true;
    error: string | null = null;

    private subscription: Subscription = new Subscription();

    expandedPhases: Set<number> = new Set();

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private programSmeService: ProgramSmeService,

        private tabService: TabService
    ) {}

    ngOnInit(): void {
        this.applicationId = this.route.snapshot.paramMap.get('id');
        if (this.applicationId) {
            this.loadApplicationDetails(this.applicationId);
        } else {
            this.error = 'Application ID not found';
            this.loading = false;
        }

        // Subscribe to candidature state changes from the service
        this.subscription.add(
            this.programSmeService.candidatureState$.subscribe((state) => {
                if (state.candidatureDetail) {
                    this.candidatureDetail = state.candidatureDetail;
                    // Initialize current phase as expanded
                    this.initializeExpandedPhases();
                } else {
                    this.candidatureDetail = null;
                }

                this.loading = state.detailLoading;

                if (state.detailError) {
                    this.error = state.detailError;
                }
            })
        );
    }

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }

    loadApplicationDetails(id: string): void {
        this.programSmeService.getCandidatureDetails(id);
    }

    goBack(): void {
        // Indicate that you want to return to the "My Applications" tab
        this.tabService.setActiveTab('my-candidatures');
        this.tabService.showTabIndicator();
        this.router.navigate(['program/list']);
    }

    viewApplication(id: string): void {}

    viewProjectdetail() {}

    // Helper method to get document status display
    getStatusClass(status: string): string {
        switch (status?.toLowerCase()) {
            case 'approved':
                return 'status-approved';
            case 'rejected':
                return 'status-rejected';
            case 'pending':
                return 'status-pending';
            default:
                return 'status-default';
        }
    }

    // To toggle phase
    togglePhase(phaseIndex: number): void {
        if (this.expandedPhases.has(phaseIndex)) {
            this.expandedPhases.delete(phaseIndex);
        } else {
            this.expandedPhases.add(phaseIndex);
        }
    }

    isPhaseExpanded(phaseIndex: number): boolean {
        return this.expandedPhases.has(phaseIndex);
    }

    private initializeExpandedPhases(): void {
        if (this.candidatureDetail?.phases) {
            // Find current phase and expand it
            const currentPhaseIndex = this.candidatureDetail.phases.findIndex(
                (phase) => phase.isCurrentPhase
            );
            if (currentPhaseIndex !== -1) {
                this.expandedPhases.clear();
                this.expandedPhases.add(currentPhaseIndex);
            }
        }
    }
}
