// exam.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { delay, map, Observable, of, ReplaySubject, tap } from 'rxjs';
import { Profil } from '../profil/profil.types';
import { Exam } from './exam.types';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class ExamService {
    // Path for exam endpoints
    pathExam = 'exam';
    private _idExam: string;

    private _exams: ReplaySubject<any[]> = new ReplaySubject<any[]>();
    private _exam: ReplaySubject<Exam> = new ReplaySubject<Exam>();
    private _examDetails: ReplaySubject<any> = new ReplaySubject<any>();
    private _indiceAvailable: Boolean;

    constructor(private _httpClient: HttpClient) {}

    // Getters and setters
    set exam(exam: Exam) {
        this._exam.next(exam);
    }
    get exam$(): Observable<Exam> {
        return this._exam.asObservable();
    }
    get examDetails$(): Observable<any> {
        return this._examDetails.asObservable();
    }
    get exams$(): Observable<any[]> {
        return this._exams.asObservable();
    }
    get indiceAvailable$() {
        return this._indiceAvailable;
    }
    get idExam(): string {
        return this._idExam;
    }
    set idExam(value: string) {
        this._idExam = value;
    }

    /**
     * Create a new exam
     * @param examData - Data for creating new exam
     * @returns Observable<Exam>
     */
    createExam(examData: {
        aim: string;
        amount?: number;
        programId?: string;
        userId?: string;
    }): Observable<Exam> {
        return this._httpClient
            .post<Exam>(`${environment.api}${this.pathExam}/create`, examData)
            .pipe(
                tap({
                    error: (error) => {
                        console.error('Service level error:', error);
                        if (error.error) {
                            console.error('Detailed error:', error.error);
                        }
                    },
                })
            );
    }

    /**
     * Get exam details by ID
     * @param examId - ID of the exam to retrieve
     */
    getExamById(examId): Observable<any> {
        this.idExam = examId;
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/details/' + examId)
            .pipe(
                tap((response) => {
                    this._examDetails.next(response);
                })
            );
    }

    /**
     * Get all exams
     */
    getAllExams(): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/all/exams')
            .pipe(
                tap((response) => {
                    this._examDetails.next(response);
                })
            );
    }

    /**
     * Get all exams by institution ID
     * @param institutionId - ID of the institution
     */
    getAllExamsByInstitutionId(institutionId): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/all/' + institutionId)
            .pipe(
                tap((response) => {
                    this._examDetails.next(response);
                })
            );
    }

    /**
     * Get usager's exams
     * @param usagerId - ID of the usager
     */
    getPersonExam(usagerId): Observable<any[]> {
        return this._httpClient
            .get<any[]>(
                environment.api +
                    this.pathExam +
                    '/' +
                    usagerId +
                    '/' +
                    'usager'
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }
}
