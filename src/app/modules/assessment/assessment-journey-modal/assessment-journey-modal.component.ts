import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ImprintService } from 'app/core/imprint/imprint.service';
import { QuizService } from 'app/core/quiz/quiz.service';
import { filter, map, Observable, switchMap, tap } from 'rxjs';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Imprint } from 'app/core/quiz/quiz.types';
import { ProgramService } from 'app/core/program/program.service';

@Component({
    selector: 'app-assessment-journey-modal',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatDialogModule, MatButtonModule],
    templateUrl: './assessment-journey-modal.component.html',
    styleUrls: ['./assessment-journey-modal.component.scss'],
})
export class AssessmentJourneyModalComponent {
    imprints$: Observable<Imprint[]>;
    imprintsSorted: Imprint[] = []; // Liste triée des empreintes
    activeImprint$: Observable<Imprint | null>; // Observable pour suivre l’empreinte active

    constructor(
        private imprintService: ImprintService,
        private quizService: QuizService, // Ajout du service quiz
        private dialogRef: MatDialogRef<AssessmentJourneyModalComponent>,
        private programService: ProgramService
    ) {
        this.imprints$ = this.imprintService.imprints$.pipe(
            map((imprints) =>
                Array.isArray(imprints) ? imprints : Object.values(imprints)
            )
        );

        // Écoute du quiz pour connaître l’empreinte active
        this.activeImprint$ = this.quizService.quiz$.pipe(
            map((quiz) => quiz?.currentImprint || null)
        );
    }

    ngOnInit(): void {
        this.programService.currentProgramId$
            .pipe(
                filter((id) => !!id),
                switchMap((id) => this.imprintService.getImprintsProgram(id)),
                tap((imprints) => {
                    this.imprintsSorted = imprints.sort(
                        (a, b) => a.imprintId.number - b.imprintId.number
                    );
                })
            )
            .subscribe();
    }

    closeModal(): void {
        this.dialogRef.close();
    }
}
