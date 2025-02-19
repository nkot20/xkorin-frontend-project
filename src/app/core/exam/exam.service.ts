// exam.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
    BehaviorSubject,
    delay,
    map,
    Observable,
    of,
    ReplaySubject,
    tap,
} from 'rxjs';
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

    // to store exam
    private _exam = new BehaviorSubject<Exam | null>(null);

    private _exams: ReplaySubject<any[]> = new ReplaySubject<any[]>();
    // private _exam: ReplaySubject<Exam> = new ReplaySubject<Exam>();
    private _examDetails: ReplaySubject<any> = new ReplaySubject<any>();
    private _indiceAvailable: Boolean;

    constructor(private _httpClient: HttpClient) {}

    // Getters and setters
    set exam(exam: Exam) {
        this._exam.next(exam);
    }
    // Getter pour l'examen observable
    get exam$(): Observable<Exam | null> {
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
                tap((exam) => {
                    this._exam.next(exam);
                    localStorage.setItem('currentExam', JSON.stringify(exam)); // Sauvegarde dans localStorage
                }),
                tap({
                    error: (error) =>
                        console.error('Service level error:', error),
                })
            );
    }

    // Méthode pour récupérer l'examen stocké
    loadExamFromStorage(): void {
        const storedExam = localStorage.getItem('currentExam');
        if (storedExam) {
            this._exam.next(JSON.parse(storedExam));
        }
    }

    /**
     * Effacer les données stockées sur l'examen
     */
    clearExam(): void {
        this._exam.next(null);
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
