import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

interface SubmissionDetailsData {
  candidature: any;
  project: any;
  programName: string;
}

@Component({
  selector: 'app-submission-details-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="max-h-[80vh] overflow-y-auto">
      <!-- Header -->
      <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold text-gray-900">Application Details</h2>
          <button mat-icon-button (click)="closeDialog()" class="text-gray-400 hover:text-gray-600">
            <mat-icon>close</mat-icon>
          </button>
        </div>
        <p class="text-sm text-gray-600 mt-1">{{ data.programName }}</p>
      </div>

      <!-- Content -->
      <div class="px-6 py-4 space-y-6">
        <!-- Application Status -->
        <div class="bg-gray-50 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-700">Application Status</span>
            <span
              class="px-3 py-1 rounded-full text-sm font-medium"
              [ngClass]="{
                'bg-green-100 text-green-800': data.candidature.status === 'approved',
                'bg-red-100 text-red-800': data.candidature.status === 'rejected',
                'bg-yellow-100 text-yellow-800': data.candidature.status === 'pending',
                'bg-blue-100 text-blue-800': data.candidature.status === 'submitted'
              }"
            >
              {{ data.candidature.status | titlecase }}
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-2">
            Submitted on: {{ formatDate(data.candidature.registeredAt) }}
          </p>
        </div>

        <!-- Applicant Information -->
        <div>
          <h3 class="flex items-center gap-2 text-base font-semibold text-gray-900 mb-3">
            <mat-icon class="text-xkorin-blue">person</mat-icon>
            <span>Applicant Information</span>
          </h3>
          <div class="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
            <!-- Display form data dynamically -->
            <div
              *ngFor="let item of getFormDataEntries()"
              class="flex flex-col sm:flex-row sm:justify-between gap-1"
            >
              <span class="text-sm font-medium text-gray-700">{{ item.key }}:</span>
              <span class="text-sm text-gray-900">{{ item.value }}</span>
            </div>

            <!-- Static fields -->
            <div class="flex flex-col sm:flex-row sm:justify-between gap-1">
              <span class="text-sm font-medium text-gray-700">Email:</span>
              <span class="text-sm text-gray-900">{{ data.candidature.email }}</span>
            </div>
            <div class="flex flex-col sm:flex-row sm:justify-between gap-1">
              <span class="text-sm font-medium text-gray-700">Phone:</span>
              <span class="text-sm text-gray-900">{{ data.candidature.tel }}</span>
            </div>
            <div
              class="flex flex-col sm:flex-row sm:justify-between gap-1"
              *ngIf="data.candidature.companyName"
            >
              <span class="text-sm font-medium text-gray-700">Company:</span>
              <span class="text-sm text-gray-900">{{ data.candidature.companyName }}</span>
            </div>
          </div>
        </div>

        <!-- Project Information -->
        <div>
          <h3 class="flex items-center gap-2 text-base font-semibold text-gray-900 mb-3">
            <mat-icon class="text-xkorin-blue">work</mat-icon>
            <span>Project Information</span>
          </h3>
          <div class="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
            <div class="flex flex-col sm:flex-row sm:justify-between gap-1">
              <span class="text-sm font-medium text-gray-700">Project Name:</span>
              <span class="text-sm text-gray-900 font-medium">{{ data.project.title }}</span>
            </div>
            <div class="flex flex-col sm:flex-row sm:justify-between gap-1">
              <span class="text-sm font-medium text-gray-700">Funding Requested:</span>
              <span class="text-sm text-gray-900 font-medium">
                {{ formatCurrency(data.project.financingNeeds) }}
              </span>
            </div>
            <div
              class="flex flex-col sm:flex-row sm:justify-between gap-1"
              *ngIf="activitySectorName"
            >
              <span class="text-sm font-medium text-gray-700">Activity Sector:</span>
              <span class="text-sm text-gray-900">{{ activitySectorName }}</span>
            </div>

            <!-- View Project Details Button -->
            <div class="pt-2 mt-2 border-t border-gray-200">
              <button
                mat-flat-button
                color="primary"
                (click)="viewProjectDetails()"
                class="w-full sm:w-auto flex items-center justify-center gap-2"
              >
                <mat-icon>visibility</mat-icon>
                <span>View Full Project Details</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4">
        <button mat-flat-button (click)="closeDialog()" class="w-full sm:w-auto">Close</button>
      </div>
    </div>
  `,
})
export class SubmissionDetailsModalComponent {
  activitySectorName: string = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: SubmissionDetailsData,
    private dialogRef: MatDialogRef<SubmissionDetailsModalComponent>,
    private router: Router
  ) {
    // Extract sector name if it's an object with a name property
    if (this.data.project?.activitySector) {
      if (typeof this.data.project.activitySector === 'object') {
        this.activitySectorName = this.data.project.activitySector.name || '';
      } else {
        this.activitySectorName = this.data.project.activitySector;
      }
    }
  }

  /**
   * Get form data entries as key-value pairs
   */
  getFormDataEntries(): { key: string; value: string }[] {
    if (!this.data.candidature?.formData) return [];

    return Object.entries(this.data.candidature.formData)
      .filter(([key]) => !['Email', 'email'].includes(key)) // Exclude email as it's shown separately
      .map(([key, value]) => ({
        key,
        value: String(value),
      }));
  }

  /**
   * Format date for display
   */
  formatDate(dateInput?: string | Date | null): string {
    if (!dateInput) return 'N/A';
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  /**
   * Format currency for display
   */
  formatCurrency(amount: number): string {
    if (!amount && amount !== 0) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0,
    }).format(amount);
  }

  /**
   * Navigate to project details page
   */
  viewProjectDetails(): void {
    if (this.data.project?._id) {
      this.dialogRef.close();
      this.router.navigate(['/project/details', this.data.project._id]);
    }
  }

  /**
   * Close the dialog
   */
  closeDialog(): void {
    this.dialogRef.close();
  }
}
