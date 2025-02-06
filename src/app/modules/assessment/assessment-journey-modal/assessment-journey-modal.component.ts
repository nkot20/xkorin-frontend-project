import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ImprintService } from 'app/core/imprint/imprint.service';
import { filter, map, Observable, switchMap, tap } from 'rxjs';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Imprint } from 'app/core/quiz/quiz.types';

@Component({
    selector: 'app-assessment-journey-modal',
    standalone: true,
    imports: [CommonModule, MatIconModule, MatDialogModule, MatButtonModule],
    templateUrl: './assessment-journey-modal.component.html',
    styleUrls: ['./assessment-journey-modal.component.scss'],
})
export class AssessmentJourneyModalComponent {
    imprints$: Observable<Imprint[]>;

    constructor(
        private imprintService: ImprintService,
        private dialogRef: MatDialogRef<AssessmentJourneyModalComponent>
    ) {
        this.imprints$ = this.imprintService.imprints$.pipe(
            map((imprints) =>
                Array.isArray(imprints) ? imprints : Object.values(imprints)
            )
        );
    }

    ngOnInit(): void {
        // temporary get imprint without program id
        // this.imprintService.getMockImprints();
        // this.imprintService
        //     .getImprints()
        //     .subscribe((error) =>
        //         console.error('Error loading imprints:', error)
        //     );

        // change with this

        this.imprintService.currentProgramId$
            .pipe(
                tap((id) => console.log('Current Program ID:', id)), // Ajout du log
                filter((id) => !!id),
                switchMap((id) => this.imprintService.getImprintsProgram(id)),
                tap((imprints) => console.log('Fetched Imprints:', imprints)) // Log des imprints
            )
            .subscribe();
    }

    closeModal(): void {
        this.dialogRef.close();
    }
}
