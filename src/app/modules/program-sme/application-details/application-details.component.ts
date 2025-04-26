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
import { ApplicationDetails } from 'app/core/program-sme/program-sme.types';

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
    applicationDetails: ApplicationDetails | null = null;
    loading = true;
    error: string | null = null;

    private subscription: Subscription = new Subscription();

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private programSmeService: ProgramSmeService
    ) {}

    ngOnInit(): void {
        this.applicationId = this.route.snapshot.paramMap.get('id');
        if (this.applicationId) {
            this.loadApplicationDetails(this.applicationId);
        } else {
            this.error = 'Application ID not found';
            this.loading = false;
        }
        // Subscribe to state changes from the service
        this.subscription.add(
            this.programSmeService.programState$.subscribe((state) => {
                if (state.applicationResponse) {
                    this.applicationDetails = state.applicationResponse;
                    this.loading = false;
                    this.error = null;
                }
                if (state.applicationError) {
                    this.error = state.applicationError;
                    this.loading = false;
                }
            })
        );
    }

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }

    loadApplicationDetails(id: string): void {
        // this.loading = true;
        this.programSmeService.getApplicationDetails(id);
    }

    goBack(): void {
        this.router.navigate(['program/list']);
    }

    downloadDocument(documentName: string): void {
        // This would be implemented when backend is available
        console.log(`Downloading document: ${documentName}`);
        // Eventually this will call a service method
    }

    viewDocument(documentName: string): void {
        // This would be implemented when backend is available
        console.log(`Viewing document: ${documentName}`);
        // Eventually this will call a service method or navigate to a document viewer
    }
}
