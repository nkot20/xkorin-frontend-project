import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    MAT_DIALOG_DATA,
    MatDialogModule,
    MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Variable } from 'app/core/quiz/quiz.types';

@Component({
    selector: 'app-assessment-congratulations-modal',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
    templateUrl: './assessment-congratulations-modal.component.html',
    styleUrls: ['./assessment-congratulations-modal.component.scss'],
})
export class AssessmentCongratulationsModalComponent {
    constructor(
        public dialogRef: MatDialogRef<AssessmentCongratulationsModalComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { dimension: Variable }
    ) {}

    closeModal(): void {
        this.dialogRef.close();
    }
}
