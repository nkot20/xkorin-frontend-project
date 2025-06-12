import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location, NgIf } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil } from 'rxjs';
import { ParticipantService } from 'app/core/participant/participant.service';

@Component({
  selector: 'app-modal-confirm-distribution',
  standalone: true,
  imports: [NgIf, MatIconModule],
  templateUrl: './modal-confirm-distribution.component.html',
  styleUrls: ['./modal-confirm-distribution.component.scss']
})
export class ModalConfirmDistributionComponent implements OnInit, OnDestroy {
  isOpen = true;
  programId: string | null = null;
  
  // Eligibility data received from the details view
  eligibilityThreshold: number = 0;
  candidatesCount: number = 0;
  totalParticipants: number = 0;
  programName: string = '';
  
  // Loading states and messages
  isSubmitting: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  
  private _unsubscribeAll: Subject<any> = new Subject<any>();

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private location: Location,
    private _participantService: ParticipantService
  ) {}

  ngOnInit(): void {
    // Retrieve the program ID from the route parameters
    this.route.paramMap
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe(params => {
        this.programId = params.get('programId');
      });

    // Retrieve eligibility data from the query parameters
    this.route.queryParams
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe(params => {
        this.eligibilityThreshold = Number(params['eligibilityThreshold']) || 0;
        this.candidatesCount = Number(params['candidatesCount']) || 0;
        this.totalParticipants = Number(params['totalParticipants']) || 0;
        this.programName = params['programName'] || 'Programme';
      });
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }

  onCancel(): void {
    this.isOpen = false;
    // Return to the previous page
    this.location.back();
  }

  onConfirm(): void {
    if (!this.programId || this.isSubmitting) {
      return;
    }

    // Reset messages
    this.errorMessage = '';
    this.successMessage = '';
    this.isSubmitting = true;

    // Prepare the data to be sent
    const submissionData = {
      threshold: this.eligibilityThreshold,
      sendEmails: true // Always send the emails upon confirmation.
    };

    // API call to submit candidates for the preselection
    this._participantService.postResultCandidatureProcessByThreshold(this.programId, submissionData)
      .pipe(takeUntil(this._unsubscribeAll))
      .subscribe({
        next: (response) => {
          this.isSubmitting = false;
          this.successMessage = 'Distribution successfully confirmed';

          
          // Wait a moment to display the success message
          setTimeout(() => {
            this.isOpen = false;
            this.location.back();
          }, 1500);
        },
        error: (error) => {
          this.isSubmitting = false;
          this.errorMessage = 'Error during the confirmation of the distribution. Please try again.';
          
        }
      });
  }
} 