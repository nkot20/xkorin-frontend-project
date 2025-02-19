import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ImprintService } from 'app/core/imprint/imprint.service';
import { QuizService } from 'app/core/quiz/quiz.service';
import { filter, map, combineLatest, switchMap } from 'rxjs';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Imprint, Quiz } from 'app/core/quiz/quiz.types';
import { ProgramService } from 'app/core/program/program.service';

@Component({
    selector: 'app-assessment-journey-modal',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatDialogModule, MatButtonModule],
    templateUrl: './assessment-journey-modal.component.html',
    styleUrls: ['./assessment-journey-modal.component.scss'],
})
export class AssessmentJourneyModalComponent implements OnInit {
    imprintsSorted: Imprint[] = [];
    activeImprint: Imprint | null = null;
    nextImprint: Imprint | null = null;
    currentImprintIndex: number = 0;
    showCertificateInfo = true;

    constructor(
        private imprintService: ImprintService,
        private quizService: QuizService,
        private dialogRef: MatDialogRef<AssessmentJourneyModalComponent>,
        private programService: ProgramService
    ) {}

    ngOnInit(): void {
        // Combiner le quiz et le chargement des imprints pour s'assurer que les 2 sont disponibles
        combineLatest([
            this.quizService.quiz$,
            this.programService.currentProgramId$.pipe(
                filter((id) => !!id),
                switchMap((id) => this.imprintService.getImprintsProgram(id)),
                // Trier les imprints par numéro
                map((imprints) =>
                    imprints.sort(
                        (a, b) => a.imprintId.number - b.imprintId.number
                    )
                )
            ),
        ]).subscribe(([quiz, sortedImprints]) => {
            this.imprintsSorted = sortedImprints;
            if (quiz?.currentImprint) {
                this.activeImprint = quiz.currentImprint;
                this.updateImprintStates(quiz.currentImprint);
            }
        });
    }

    /**
     * Met à jour les statuts des imprints en fonction de l'imprint active
     */
    private updateImprintStates(activeImprint: Imprint): void {
        if (!this.imprintsSorted.length) return;

        // Trouver l'index de l'imprint active dans le tableau trié
        this.currentImprintIndex = this.imprintsSorted.findIndex(
            (imp) => imp.imprintId._id === activeImprint.imprintId._id
        );

        // Marquer toutes les empreintes précédentes comme complétées
        for (let i = 0; i < this.currentImprintIndex; i++) {
            this.imprintsSorted[i].status = 'completed';
        }

        // Mettre à jour le statut de l'imprint active
        this.activeImprint = activeImprint;
        if (activeImprint.progress === 100) {
            this.activeImprint.status = 'completed';
        } else {
            this.activeImprint.status = 'in-progress';
        }

        // Définir la prochaine imprint
        if (this.currentImprintIndex < this.imprintsSorted.length - 1) {
            this.nextImprint =
                this.imprintsSorted[this.currentImprintIndex + 1];
            this.nextImprint.status = 'not-started';
        } else {
            this.nextImprint = null;
        }

        // Réinitialiser le statut des empreintes suivantes
        for (
            let i = this.currentImprintIndex + 2;
            i < this.imprintsSorted.length;
            i++
        ) {
            this.imprintsSorted[i].status = 'not-started';
        }
    }

    // -------------------
    // Les autres méthodes (close, startImprint, isNextImprint, getImprintDescription, getButtonText,
    // getImprintStatusClass, getImprintTextClass) restent inchangées.
    // -------------------

    close(): void {
        this.dialogRef.close();
    }

    startImprint(): void {
        this.close();
    }

    isNextImprint(imprint: Imprint, activeImprint: Imprint | null): boolean {
        if (!activeImprint || !this.imprintsSorted.length) return false;
        const currentIndex = this.imprintsSorted.findIndex(
            (imp) => imp.imprintId._id === activeImprint.imprintId._id
        );
        if (
            currentIndex === -1 ||
            currentIndex >= this.imprintsSorted.length - 1
        )
            return false;
        return (
            this.imprintsSorted[currentIndex + 1].imprintId._id ===
            imprint.imprintId._id
        );
    }

    getImprintDescription(imprint: Imprint): string {
        if (imprint === this.nextImprint) {
            return `let continue with ${imprint.imprintId.name}`;
        }
        if (imprint.imprintId.number === 1 && !this.activeImprint) {
            return `let begin ${imprint.imprintId.name}`;
        }
        if (imprint === this.activeImprint) {
            return `let continue with ${imprint.imprintId.name}`;
        }
        return `let continue with ${imprint.imprintId.name}`;
    }

    getButtonText(): string {
        if (!this.activeImprint) {
            // Cas où le quiz n'a pas encore démarré : on démarre avec la première empreinte
            return `let begin ${this.imprintsSorted[0]?.imprintId.name}`;
        } else if (this.nextImprint) {
            return `let continue with ${this.nextImprint.imprintId.name}`;
        } else {
            // Si aucune prochaine empreinte n'est définie, on continue avec l'empreinte active
            return `let continue with ${this.activeImprint.imprintId.name}`;
        }
    }

    getImprintStatusClass(imprint: Imprint): string {
        const baseClasses =
            'w-8 h-8 rounded-full flex items-center justify-center text-white z-10 transition-all duration-300';

        if (imprint.status === 'completed') {
            return `${baseClasses} bg-green-500`;
        }
        if (imprint.imprintId.number === 1) {
            return baseClasses;
        }
        if (
            this.activeImprint &&
            imprint.imprintId._id === this.activeImprint.imprintId._id
        ) {
            return `${baseClasses} bg-blue-500 ring-4 ring-blue-200`;
        }
        if (
            this.nextImprint &&
            imprint.imprintId._id === this.nextImprint.imprintId._id
        ) {
            return `${baseClasses} bg-yellow-500 ring-4 ring-yellow-200`;
        }
        return `${baseClasses} bg-gray-300`;
    }

    getImprintTextClass(imprint: Imprint): string {
        const baseClasses = 'font-medium mb-1';
        if (imprint.status === 'completed') {
            return `${baseClasses} text-green-500`;
        }
        if (imprint.imprintId.number === 1) {
            return baseClasses;
        }
        if (
            this.activeImprint &&
            imprint.imprintId._id === this.activeImprint.imprintId._id
        ) {
            return `${baseClasses} text-blue-500`;
        }
        if (
            this.nextImprint &&
            imprint.imprintId._id === this.nextImprint.imprintId._id
        ) {
            return `${baseClasses} text-yellow-600`;
        }
        return `${baseClasses} text-gray-600`;
    }
}
