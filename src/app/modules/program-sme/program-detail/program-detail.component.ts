import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProgramDetails } from 'app/core/program-sme/program-sme.types';
import { ProgramSmeService } from 'app/core/program-sme/program-sme.service';

@Component({
    selector: 'app-program-detail',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatButtonModule, RouterModule],
    templateUrl: './program-detail.component.html',
    styleUrls: ['./program-detail.component.scss'],
})
export class ProgramDetailComponent implements OnInit, OnDestroy {
    programDetails: ProgramDetails | null = null;
    isLoading = false;
    error: string | null = null;
    activeTab = 0;

    // Variables pour l'affichage dans le template
    program: any = {}; // Pour stocker les données temporaires pour le template

    private subscription: Subscription = new Subscription();

    constructor(
        private router: Router,
        private route: ActivatedRoute,
        private programService: ProgramSmeService
    ) {}

    ngOnInit(): void {
        // S'abonner aux changements d'état
        this.subscription.add(
            this.programService.programState$.subscribe((state) => {
                this.programDetails = state.programDetails;
                this.isLoading = state.detailsLoading;
                this.error = state.error;

                // Préparer les données pour l'affichage
                if (this.programDetails) {
                    this.setupProgramData();
                }
            })
        );

        // Récupérer l'ID du programme depuis l'URL et charger les détails
        this.subscription.add(
            this.route.params.subscribe((params) => {
                const programId = params['id'];
                console.log('ID reçu dans le détail:', programId);
                if (programId) {
                    this.isLoading = true; // Marquer comme en cours de chargement
                    this.programService.getProgramDetails(programId);
                }
            })
        );
    }

    ngOnDestroy(): void {
        // Se désabonner pour éviter les fuites mémoire
        this.subscription.unsubscribe();
    }

    // Configure les données du programme pour l'affichage
    private setupProgramData(): void {
        if (!this.programDetails) return;

        // Configuration des données pour le template
        this.program = {
            title: this.programDetails.program.name,
            openingDate: this.formatDate(this.programDetails.program.startDate),
            closingDate: this.formatDate(this.programDetails.program.endDate),
            financing: this.programDetails.program.amount,
            maxParticipants: this.programDetails.program.numberOfParticipants,
            duration: this.calculateDuration(
                this.programDetails.program.startDate,
                this.programDetails.program.endDate
            ),
            managers: {
                coordinator:
                    this.programDetails.program.coordinatorName ||
                    'Non spécifié',
                projectManager: 'Non spécifié', // Ajouter si disponible
            },
        };
    }

    goBack(): void {
        this.router.navigate(['/program/list']);
    }

    applyNow(): void {
        // À implémenter pour la logique de candidature
        console.log('Postuler au programme');
    }

    // Helper pour formater la date
    formatDate(dateString: string): string {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }

    // Helper pour calculer la durée entre deux dates en mois
    calculateDuration(startDate: string, endDate: string): string {
        if (!startDate || !endDate) return '';

        const start = new Date(startDate);
        const end = new Date(endDate);

        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffMonths = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));

        return `${diffMonths} ${diffMonths > 1 ? 'Months' : 'Month'}`;
    }

    // activity sector
    getActivitySector() {
        return this.programDetails.eligibilityCriteria.find(
            (item: any) => item.standardFieldId?.name === "Secteur d'activité"
        );
    }
}
