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
import { Observable } from 'rxjs';
import { ProgramSmeService } from 'app/core/program-sme/program-sme.service';
import { Application } from 'app/core/program-sme/program-sme.types';
import { Router } from '@angular/router';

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
    ],
    templateUrl: './application-list.component.html',
    styleUrls: ['./application-list.component.scss'],
})
export class ApplicationListComponent implements OnInit {
    applications$: Observable<Application[]>;
    selectedStatus: string = 'All Statuses';
    selectedDate: string = 'All Date';
    searchText: string = '';

    statusOptions: string[] = [
        'All Statuses',
        'Under Study',
        'Approved',
        'Rejected',
    ];
    dateOptions: string[] = [
        'All Date',
        'Today',
        'This Week',
        'This Month',
        'This Year',
    ];

    constructor(
        private programSmeService: ProgramSmeService,
        private router: Router
    ) {}

    ngOnInit(): void {
        this.loadApplications();
    }

    loadApplications(): void {
        this.applications$ = this.programSmeService.getApplications();
    }

    filterApplications(): void {
        // Implement filtering logic that would call the service with appropriate parameters
        // this.applications$ = this.programSmeService.getFilteredApplications(
        //   this.searchText,
        //   this.selectedStatus === 'All Statuses' ? null : this.selectedStatus,
        //   this.selectedDate === 'All Date' ? null : this.selectedDate
        // );
    }

    viewDetails(applicationId: string): void {
        // Navigate to details or open a dialog
        console.log(`Viewing details for application: ${applicationId}`);
        this.router.navigate(['application/detail', applicationId]);
    }

    getProgressColor(progression: number): string {
        if (progression < 50) return '#F97316'; // orange-500
        if (progression < 75) return '#3B82F6'; // blue-500
        return '#10B981'; // green-500
    }
}
