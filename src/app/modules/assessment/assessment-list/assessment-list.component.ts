import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExamService } from 'app/core/exam/exam.service';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

@Component({
    selector: 'app-assessment-list',
    standalone: true,
    imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule],
    templateUrl: './assessment-list.component.html',
    styleUrls: ['./assessment-list.component.scss'],
})
export class AssessmentListComponent {
    displayedColumns: string[] = [
        'code',
        'objective',
        'institution',
        'program',
    ];
    mockExams: any[] = [];

    constructor(private examService: ExamService, private router: Router) {}

    ngOnInit() {
        this.examService.exams$.subscribe((exams) => {
            this.mockExams = exams;
        });

        // Add initial data through service
        this.examService.createExam({
            code: 'CODE123',
            objective: 'Initial Assessment',
            institution: 'Test Institution',
            program: 'Test Program',
        });
        // Émettre les données simulées
        this.examService.getPersonExam('mockPersonId').subscribe();
    }

    openAssessment(assessment: any): void {
        this.router.navigate(['/assessment/quiz', assessment.code]);
    }
}
