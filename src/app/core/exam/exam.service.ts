// exam.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, ReplaySubject, tap } from 'rxjs';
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
    private readonly _exam = new BehaviorSubject<Exam | null>(null);

    private readonly _exams: ReplaySubject<any[]> = new ReplaySubject<any[]>();
    // private _exam: ReplaySubject<Exam> = new ReplaySubject<Exam>();
    private readonly _examDetails: ReplaySubject<any> =
        new ReplaySubject<any>();
    private readonly _indiceAvailable: boolean;

    constructor(private readonly _httpClient: HttpClient) {}

    // Getters and setters
    set exam(exam: Exam) {
        this._exam.next(exam);
    }
    // Getter Examen observable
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
        projectId?: string;
        usagerId?: string;
    }): Observable<Exam> {
        return this._httpClient
            .post<Exam>(`${environment.api}${this.pathExam}/create`, examData)
            .pipe(
                tap((exam) => {
                    this._exam.next(exam);
                    localStorage.setItem('currentExam', JSON.stringify(exam));
                })
            );
    }

    // fetch exam in local storage
    loadExamFromStorage(): void {
        const storedExam = localStorage.getItem('currentExam');
        if (storedExam) {
            this._exam.next(JSON.parse(storedExam));
        }
    }

    /**
     * clear exam storage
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

    getConfidenceIndexByUsagerAndProgram(
        usagerId: string,
        programId: string
    ): Observable<any[]> {
        return this._httpClient
            .get<any>(
                environment.api +
                    this.pathExam +
                    '/usagers/' +
                    usagerId +
                    '/programs/' +
                    programId +
                    'confidence-index'
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getConfidenceIndexByProgram(programId: string): Observable<any[]> {
        return this._httpClient
            .get<any>(
                environment.api +
                    this.pathExam +
                    '/programs/' +
                    programId +
                    '/users/confidence-index'
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getTotalCountExamForPopulation(): Observable<{ totalEvaluations: number }> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/countAll')
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getTotalExamForUsager(usagerId: string): Observable<{ count: number }> {
        return this._httpClient
            .get<any>(
                environment.api +
                    this.pathExam +
                    '/usagers/' +
                    usagerId +
                    '/exams/count'
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getAuditPercentage(): Observable<{
        totalExams: number;
        auditedPercentage: number;
        nonAuditedPercentage: number;
    }> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/audit-percentage')
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getUsagerAuditPercentage(
        usagerId: String
    ): Observable<{
        totalExams: number;
        auditedPercentage: number;
        nonAuditedPercentage: number;
    }> {
        return this._httpClient
            .get<any>(
                environment.api +
                    this.pathExam +
                    '/audit-percentage/' +
                    usagerId
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getValueIndicePopulationByProgram(
        programId: String
    ): Observable<{ indice: number }> {
        return this._httpClient
            .get<any>(
                environment.api +
                    this.pathExam +
                    '/programs/' +
                    programId +
                    '/users/confidence-index'
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getValueIndiceUsagerByProgram(
        usagerId: String,
        programId: String
    ): Observable<{
        totalCci: number;
        averageCci: number;
        examsCount: number;
    }> {
        return this._httpClient
            .get<any>(
                environment.api +
                    this.pathExam +
                    '/usagers/' +
                    usagerId +
                    '/programs/' +
                    programId +
                    '/confidence-index'
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getGlobalMonthlyMaxCci(): Observable<any> {
        return this._httpClient
            .get<any>(
                environment.api + this.pathExam + '/global-monthly-max-cci'
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getGlobalMonthlyMinCci(): Observable<any> {
        return this._httpClient
            .get<any>(
                environment.api + this.pathExam + '/global-monthly-min-cci'
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getGlobalMonthlyUsagerCci(usagerId: String): Observable<any> {
        return this._httpClient
            .get<any>(
                environment.api +
                    this.pathExam +
                    '/user-monthly-cci/' +
                    usagerId
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getGlobalMonthlyAvgCci(): Observable<any> {
        return this._httpClient
            .get<any>(
                environment.api + this.pathExam + '/global-monthly-avg-cci'
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    //Updated dashboard
    //Block1
    getBlock1Dashboard(usagerId: String): Observable<any> {
        return this._httpClient
            .get<any>(
                environment.api + this.pathExam + '/project-stats/' + usagerId
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    //Block2
    getBlock2Dashboard(programId: String, projectId: String, usagerId: String): Observable<any> {
        return this._httpClient
            .get<any>(
                environment.api +
                    this.pathExam +
                    '/programs/' +
                    programId +
                    '/projects/' +
                    projectId +
                    '/confidence-indices/' +
                    usagerId
            )//{{api_url}}/front-office/exam/programs/669519b09fe0fbcbcff9a469/projects/67e7a3312f08ed50577e1a00/confidence-indices/679917d59a6df9f8e491f65e
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    //Block3: Incompleted.
    getBlock3Dashboard(usagerId: String): Observable<any> {
        return this._httpClient
            .get<any>(
                environment.api + this.pathExam + '/global-monthly-avg-cci'
            )
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    //Block4
    getBlock4Dashboard(
        programId: string,
        projectId: string,
        usagerId: String
    ): Observable<any> {
        // Construire l'URL en fonction des paramètres disponibles
        let url = `${environment.api}${this.pathExam}/confidence-index-evolution/${usagerId}`;
        
        // Ajouter programId et projectId s'ils sont définis
        if (programId) {
            url += `/${programId}`;
            if (projectId) {
                url += `/${projectId}`;
            }
        }
        
        return this._httpClient.get<any>(url)
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }
}
