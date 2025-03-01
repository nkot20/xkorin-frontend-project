import { Injectable } from '@angular/core';
import { catchError, Observable, ReplaySubject, tap, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { StateService } from '../state/state.service';
import { CompanyService } from '../company/company.service';

@Injectable({
    providedIn: 'root',
})
export class ImprintService {
    private imprintPath = 'imprint';

    private _imprints: ReplaySubject<any[]> = new ReplaySubject<any[]>();
    private _indexScore: ReplaySubject<number> = new ReplaySubject<number>();
    private _imprintStatistics: ReplaySubject<any[]> = new ReplaySubject<
        any[]
    >();
    private _imprintsValues: ReplaySubject<any[]> = new ReplaySubject<any[]>();
    private _infosImprintDetailsCompanyAssessment: ReplaySubject<any[]> =
        new ReplaySubject<any[]>();
    private _examDetails: ReplaySubject<any> = new ReplaySubject<any>();
    // currentProgramId$: ReplaySubject<any> = new ReplaySubject<any>();
    private _imprintScores: Map<string, number> = new Map();
    private _examScore: ReplaySubject<number> = new ReplaySubject<number>(1);

    /**
     * Constructor
     */
    constructor(
        private _httpClient: HttpClient,
        private _stateService: StateService,
        private _companyService: CompanyService
    ) {
        this._imprints.next([]); // Initialize with empty array
    }

    get imprints$(): Observable<any[]> {
        return this._imprints.asObservable();
    }

    get indexScore$(): Observable<number> {
        return this._indexScore.asObservable();
    }

    get imprintStatistics$(): Observable<any[]> {
        return this._imprintStatistics.asObservable();
    }

    get imprintsValues$(): Observable<any[]> {
        return this._imprintsValues.asObservable();
    }

    get infosImprintDetailsCompany$(): ReplaySubject<any[]> {
        return this._infosImprintDetailsCompanyAssessment;
    }

    set infosImprintDetailsCompany$(value: ReplaySubject<any[]>) {
        this._infosImprintDetailsCompanyAssessment = value;
    }

    get examDetails$(): ReplaySubject<any> {
        return this._examDetails;
    }

    set examDetails$(value: ReplaySubject<any>) {
        this._examDetails = value;
    }

    get imprintScores$(): Observable<Map<string, number>> {
        return new Observable((observer) => {
            observer.next(this._imprintScores);
        });
    }

    get examScore$(): Observable<number> {
        return this._examScore.asObservable();
    }

    /**
     * fetch imprint score
     */
    getImprintScore(imprintId: string, examId: string): Observable<any> {
        const url = `${environment.api}imprint/score/${imprintId}/${examId}`;

        return this._httpClient.get<any>(url).pipe(
            tap((response) => {}),
            catchError((error) => {
                console.error('Error fetching imprint score:', error);
                return throwError(error);
            })
        );
    }

    /**
     * fetch exam score (inclusive index)
     */
    getExamScore(examId: string): Observable<any> {
        const url = `${environment.api}/${this.imprintPath}/cii/${examId}`;
        return this._httpClient.get<any>(url).pipe(
            tap((response) => {}),
            catchError((error) => {
                console.error('Error fetching imprint score:', error);
                return throwError(error);
            })
        );
    }

    /**
     * get imprint without child
     */
    getImprints(): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.imprintPath + '/list')
            .pipe(
                tap((response) => {
                    this._imprints.next(response);
                })
            );
    }

    /**
     * get imprint child
     */
    getImprintsWithVariables(profilId, subcategoryId): Observable<any[]> {
        return this._httpClient
            .get<any[]>(
                environment.api +
                    this.imprintPath +
                    '/variable-questions/' +
                    profilId +
                    '/' +
                    subcategoryId
            )
            .pipe(
                tap((response: any) => {
                    this._stateService.setData(response);

                    this._imprints.next(response);
                })
            );
    }

    /**
     * get program imprint
     * To start an evaluation after initialization
     */
    getImprintsProgram(programId): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + '/imprint-program/' + programId)
            .pipe(
                tap((response) => {
                    this._imprints.next(response);
                })
            );
    }

    /**
     * Continue evaluation for an exam
     * @param imprintId Imprint ID
     * @param profilId Profile ID
     * @param examId Exam ID
     * @returns Observable<any>
     */
    continueEvaluation(
        imprintId: string,
        profilId: string,
        examId: string
    ): Observable<any> {
        const url = `${environment.api}${this.imprintPath}/continue-evaluation-full/${imprintId}/${profilId}/${examId}`;

        return this._httpClient.get<any>(url).pipe(
            tap((response) => {
                console.log('Réponse de continueEvaluation:', {
                    imprintId,
                    profilId,
                    examId,
                    response,
                });
            })
        );
    }

    getRemainingVariablesForImprints(profilId, subcategoryId, isoCode, examId) {
        console.log(profilId, subcategoryId);
        return this._httpClient
            .get<any[]>(
                environment.api +
                    this.imprintPath +
                    '/remaining-variables/' +
                    profilId +
                    '/' +
                    subcategoryId +
                    '/' +
                    isoCode +
                    '/' +
                    examId
            )
            .pipe(
                tap((response: any) => {
                    this._stateService.setData(response);
                    this._imprints.next(response);
                })
            );
    }
    getImprintsByExam(examId): Observable<any[]> {
        return this._httpClient
            .get<any[]>(
                environment.api + this.imprintPath + '/dashboard/' + examId
            )
            .pipe(
                tap((response: any[]) => {
                    response = response.sort((a, b) => {
                        if (a.imprint.number > b.imprint.number) return 1;
                        else return -1;
                    });

                    this._imprints.next(response);
                })
            );
    }

    getExamIndex(examId): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.imprintPath + '/cii/' + examId)
            .pipe(
                tap((response) => {
                    this._indexScore.next(response.score);
                })
            );
    }

    getStatistics(): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.imprintPath + '/statistics')
            .pipe(
                tap((response) => {
                    this._imprintStatistics.next(response);
                })
            );
    }

    getImprintsValues(examId): Observable<any> {
        return this._httpClient
            .get<any>(
                environment.api +
                    this.imprintPath +
                    '/imprints-values/' +
                    examId
            )
            .pipe(
                tap((response) => {
                    this._imprintsValues.next(response);
                })
            );
    }

    getImprintsValuesDetailsCompanies(
        institutionId,
        personId
    ): Observable<any> {
        return this._httpClient
            .get<any>(
                environment.api +
                    this.imprintPath +
                    '/' +
                    institutionId +
                    '/evolution/' +
                    personId
            )
            .pipe(
                tap((response) => {
                    this._imprintsValues.next(response.imprintValue);
                    this._imprints.next(response.variableTree);
                    this._infosImprintDetailsCompanyAssessment.next(
                        response.evolution
                    );
                    this._examDetails.next(response.examDetails);
                    this._companyService.companies.next(response.company);
                })
            );
    }

    getImprintsValuesEvolutionOfPerson(personId): Observable<any> {
        return this._httpClient
            .get<any>(
                environment.api + this.imprintPath + '/evolution/' + personId
            )
            .pipe(
                tap((response) => {
                    this._imprintsValues.next(response.imprintValue);
                    this._imprints.next(response.variableTree);
                    this._infosImprintDetailsCompanyAssessment.next(
                        response.evolution
                    );
                    this._examDetails.next(response.examDetails);
                })
            );
    }
}
