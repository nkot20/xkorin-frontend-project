import { Injectable } from '@angular/core';
import { Observable, ReplaySubject, tap } from 'rxjs';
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

    // mock data
    getMockImprints(): Observable<any[]> {
        const mockData = [
            {
                _id: '6637a43d72e10eed26cd7d62',
                name: 'Wellbeing',
                number: 5,
                createdAt: '2024-05-05T15:22:37.135Z',
                updatedAt: '2024-05-05T15:22:37.135Z',
                __v: 0,
                color: '#13a52d',
            },
            {
                _id: '6637b3d79884508404082ce7',
                name: 'Entrepreneurship',
                number: 3,
                createdAt: '2024-05-05T16:29:11.185Z',
                updatedAt: '2024-05-05T16:29:11.185Z',
                __v: 0,
                color: '#1d1d20',
            },
            {
                _id: '663a050bc986d59858066e92',
                name: 'Modernization',
                number: 4,
                createdAt: '2024-05-07T10:40:11.453Z',
                updatedAt: '2024-05-07T10:40:11.453Z',
                __v: 0,
                color: '#daa40e',
            },
            {
                _id: '663a05d5c986d59858066ea9',
                name: 'Vulnerabilty',
                number: 1,
                createdAt: '2024-05-07T10:43:33.762Z',
                updatedAt: '2024-05-07T10:43:33.762Z',
                __v: 0,
                color: '#1D4ED8',
            },
            {
                _id: '663a0629c986d59858066ebd',
                name: 'Training',
                number: 2,
                createdAt: '2024-05-07T10:44:57.116Z',
                updatedAt: '2024-05-07T10:44:57.116Z',
                __v: 0,
                color: '#8b8bd7',
            },
        ];
        this._imprints.next(mockData);
        return this._imprints.asObservable();
    }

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

    getImprintsProgram(programId): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + '/imprint-program/' + programId)
            .pipe(
                tap((response) => {
                    this._imprints.next(response);
                    console.log(response);
                })
            );
    }

    getImprints(): Observable<any> {
        return this._httpClient
            .get<any>(environment.api + this.imprintPath + '/list')
            .pipe(
                tap((response) => {
                    this._imprints.next(response);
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
