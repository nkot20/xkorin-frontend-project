import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { JuryService } from 'app/core/jury/jury.service';

@Component({
    selector: 'app-invitation',
    standalone: true,
    imports: [CommonModule, RouterLink],
    templateUrl: './invitation.component.html',
    styleUrls: ['./invitation.component.scss'],
})
export class InvitationComponent implements OnInit {
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private juryService = inject(JuryService);

    token: string | null = null;
    loading = false;
    processing = false;
    error: string | null = null;
    success = false;

    ngOnInit(): void {
        this.token = this.route.snapshot.paramMap.get('token');

        if (!this.token) {
            this.error = 'Invalid invitation link.';
        }
    }

    acceptInvitation(): void {
        if (!this.token || this.processing) return;

        this.processing = true;

        this.juryService.acceptInvitation(this.token).subscribe({
            next: (response) => {
                this.processing = false;
                this.success = true;

                // Mark as new jury in localStorage
                localStorage.setItem('newJuryFlow', 'true');

                // Redirect to sign-in page with jury parameter
                setTimeout(() => {
                    this.router.navigate(['/sign-in'], {
                        queryParams: { newJury: 'true' },
                    });
                }, 1000);
            },
            error: (error: HttpErrorResponse) => {
                this.processing = false;
                this.handleError(error);
            },
        });
    }

    declineInvitation(): void {
        // Navigate to home page when declining
        this.router.navigate(['/']);
    }

    private handleError(error: HttpErrorResponse): void {
        // Simply display the error message from backend
        this.error =
            error.error?.message ||
            error.error?.error ||
            error.message ||
            'An error occurred. Please try again.';
    }
}
