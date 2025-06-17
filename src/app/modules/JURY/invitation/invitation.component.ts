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
            this.error = "Lien d'invitation invalide.";
        }
    }

    acceptInvitation(): void {
        if (!this.token || this.processing) return;

        this.processing = true;

        // Utilisation réelle avec votre service:

        this.juryService.acceptInvitation(this.token).subscribe({
            next: (response) => {
                this.processing = false;
                this.success = true;

                // Redirection vers la page de connexion après succès
                setTimeout(() => {
                    this.router.navigate(['/sign-in']);
                }, 1500);
            },
            error: (error: HttpErrorResponse) => {
                this.processing = false;
                this.handleError(error);
            },
        });

        // Simulation - à supprimer quand vous utilisez le service
        // setTimeout(() => {
        //     this.processing = false;
        //     this.success = true;

        //     setTimeout(() => {
        //         this.router.navigate(['/sign-in']);
        //     }, 1500);
        // }, 1000);
    }

    declineInvitation(): void {
        this.router.navigate(['/']);
    }

    private handleError(error: HttpErrorResponse): void {
        switch (error.status) {
            case 404:
            case 410:
                this.error = "Cette invitation n'est plus valide.";
                break;
            default:
                this.error = 'Une erreur est survenue. Veuillez réessayer.';
        }
    }
}
