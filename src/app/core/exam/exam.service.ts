import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, ReplaySubject, tap } from 'rxjs';
import { Profil } from '../profil/profil.types';
import { Exam } from './exam.types';
import { environment } from '../../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class ExamService {
    pathExam = '/exam';
    private _idExam: string;

    private _exams: ReplaySubject<any[]> = new ReplaySubject<any[]>();
    private _exam: ReplaySubject<Exam> = new ReplaySubject<Exam>();
    private _examDetails: ReplaySubject<any> = new ReplaySubject<any>();
    private _indiceAvailable: Boolean;
    constructor(private _httpClient: HttpClient) {}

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
    createExam(exam): Observable<any> {
        return this._httpClient.post<Exam>(
            environment.api + this.pathExam + '/create',
            exam
        );
    }

    getPersonExam(personId): Observable<any[]> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/' + personId)
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getExamByUsager(usagerId: string): Observable<any[]> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/' + usagerId + '/usager')
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }
    
    getConfidenceIndexByUsagerAndProgram(usagerId: string, programId: string): Observable<any[]> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/usagers/' + usagerId + '/programs/' + programId + 'confidence-index')
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }
    
    getConfidenceIndexByProgram(programId: string): Observable<any[]> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/programs/' + programId + '/users/confidence-index')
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
            .get<any>(environment.api + this.pathExam + '/usagers/' + usagerId + '/exams/count')
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }
        
    getAuditPercentage(): Observable<{ totalExams: number, auditedPercentage: number, nonAuditedPercentage: number }> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/audit-percentage')
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getUsagerAuditPercentage(usagerId: String): Observable<{ totalExams: number, auditedPercentage: number, nonAuditedPercentage: number }> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/audit-percentage/' + usagerId)
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }
            


    getValueIndicePopulationByProgram(programId: String): Observable< {indice: number} > {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/programs/' + programId + '/users/confidence-index')
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getValueIndiceUsagerByProgram(usagerId: String, programId: String): Observable< { totalCci: number, averageCci: number, examsCount: number } > {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/usagers/' + usagerId + '/programs/' + programId + '/confidence-index')
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getGlobalMonthlyMaxCci(): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/global-monthly-max-cci')
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getGlobalMonthlyMinCci(): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/global-monthly-min-cci')
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }
    
    getGlobalMonthlyUsagerCci(usagerId: String): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/user-monthly-cci/' + usagerId)
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

    getGlobalMonthlyAvgCci(): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/global-monthly-avg-cci')
            .pipe(
                tap((response) => {
                    this._exams.next(response);
                })
            );
    }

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

    getAllExams(): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/all/exams')
            .pipe(
                tap((response) => {
                    this._examDetails.next(response);
                })
            );
    }

    getAllExamsByInstitutionId(institutionId): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.pathExam + '/all/' + institutionId)
            .pipe(
                tap((response) => {
                    this._examDetails.next(response);
                })
            );
    }

    // /front-office/exam/usagers/679917d59a6df9f8e491f65e/programs/669519b09fe0fbcbcff9a469/confidence-index


}
