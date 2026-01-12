import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, Observable, ReplaySubject, tap, throwError } from 'rxjs';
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
  private _imprintStatistics: ReplaySubject<any[]> = new ReplaySubject<any[]>();
  private _imprintsValues: ReplaySubject<any[]> = new ReplaySubject<any[]>();
  private _infosImprintDetailsCompanyAssessment: ReplaySubject<any[]> = new ReplaySubject<any[]>();
  private _examDetails: ReplaySubject<any> = new ReplaySubject<any>();
  // currentProgramId$: ReplaySubject<any> = new ReplaySubject<any>();
  private _imprintScores: Map<string, number> = new Map();
  private _examScore: ReplaySubject<number> = new ReplaySubject<number>(1);
  //  program important variables
  private _programImportantVariables: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private _programImportantVariablesLoading: BehaviorSubject<boolean> =
    new BehaviorSubject<boolean>(false);
  private _programImportantVariablesError: BehaviorSubject<string | null> = new BehaviorSubject<
    string | null
  >(null);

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

  // getters for program important variables (for needs)
  get programImportantVariables$(): Observable<any> {
    return this._programImportantVariables.asObservable();
  }

  get programImportantVariablesLoading$(): Observable<boolean> {
    return this._programImportantVariablesLoading.asObservable();
  }

  get programImportantVariablesError$(): Observable<string | null> {
    return this._programImportantVariablesError.asObservable();
  }

  /**
   * Get important variables for a specific program and user
   * @param programId Program ID
   * @param userId User ID
   * @returns Observable<any>
   */
  getProgramImportantVariables(programId: string, userId: string): Observable<any> {
    this._programImportantVariablesLoading.next(true);
    this._programImportantVariablesError.next(null);

    const url = `${environment.api}program/${programId}/user/${userId}/important-variables`;

    return this._httpClient.get<any>(url).pipe(
      tap((response) => {
        this._programImportantVariables.next(response);
        this._programImportantVariablesLoading.next(false);
      }),
      catchError((error) => {
        this._programImportantVariablesError.next(
          error.message || 'Failed to load program important variables'
        );
        this._programImportantVariablesLoading.next(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Reset program important variables state
   */
  resetProgramImportantVariables(): void {
    this._programImportantVariables.next(null);
    this._programImportantVariablesLoading.next(false);
    this._programImportantVariablesError.next(null);
  }

  /**
   * fetch imprint score relative to the global population of xkorin and a population of a program
   * because imprint calcul don't include importance
   */
  getImprintScore(imprintId: string, examId: string): Observable<any> {
    const url = `${environment.api}imprint/population-imprint/${imprintId}/${examId}`;

    return this._httpClient.get<any>(url).pipe(tap((response) => {}));
  }

  /**
   * Fetch imprint score in the context of a PROGRAM/PROJECT
   */
  getImprintProgramScore(imprintId: string, examId: string, projectId: string): Observable<any> {
    const url = `${environment.api}imprint/imprint-program-score/${imprintId}/${examId}/${projectId}`;
    return this._httpClient.get<any>(url);
  }

  /**
   * fetch exam score (inclusive index) relative to the global population of xkorin
   */
  getExamScore(examId: string): Observable<any> {
    const url = `${environment.api}/${this.imprintPath}/global-population-index/${examId}`;
    return this._httpClient.get<any>(url).pipe(tap((response) => {}));
  }

  /**
   * Calculate/Fetch exam index in the context of a PROGRAM/PROJECT
   */
  getProgramIndexScore(examId: string, projectId: string, programId: string): Observable<any> {
    const url = `${environment.api}imprint/calculate-initial-indices/${examId}/${projectId}`;
    return this._httpClient.post<any>(url, { programId });
  }

  /**
   * Fetch the exam global index certificate and return its path
   */
  getExamIndexCertificate(examId: string): Observable<{
    success: boolean;
    certificatePath: string;
    message: string;
  }> {
    const url = `${environment.api}imprint/exam-index-certificate/${examId}`;
    return this._httpClient.get<{
      success: boolean;
      certificatePath: string;
      message: string;
    }>(url);
  }

  /**
   * Fetch the imprint certificate and return its path
   */
  getImprintCertificate(
    examId: string,
    imprintId: string
  ): Observable<{
    success: boolean;
    certificatePath: string;
  }> {
    const url = `${environment.api}imprint/certificate-imprint/${examId}/${imprintId}`;
    return this._httpClient.get<{
      success: boolean;
      certificatePath: string;
    }>(url);
  }

  /**
   * get imprint without child
   */
  getImprints(): Observable<any> {
    return this._httpClient.get<any>(environment.api + this.imprintPath + '/list').pipe(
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
        environment.api + this.imprintPath + '/variable-questions/' + profilId + '/' + subcategoryId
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
    return this._httpClient.get<any>(environment.api + '/imprint-program/' + programId).pipe(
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
  continueEvaluation(imprintId: string, profilId: string, examId: string): Observable<any> {
    const url = `${environment.api}${this.imprintPath}/continue-evaluation-full/${imprintId}/${profilId}/${examId}`;

    return this._httpClient.get<any>(url).pipe(tap((response) => {}));
  }

  // ****************************************** Program certificates *****************************************************

  /**
   * Download all certificates for all projects in a program (ZIP)
   */
  downloadAllProgramCertificates(programId: string): Observable<Blob> {
    return this._httpClient.get(
      `${environment.api}/imprint/program/${programId}/certificates/all`,
      {
        responseType: 'blob',
      }
    );
  }

  /**
   * Download certificate for one project
   */
  downloadProjectCertificate(programId: string, projectId: string): Observable<Blob> {
    return this._httpClient.get(
      `${environment.api}/imprint/program/${programId}/project/${projectId}/certificate`,
      {
        responseType: 'blob',
      }
    );
  }

  /**
   * Download certificates for all team members of a project (ZIP)
   */
  downloadTeamCertificates(programId: string, projectId: string): Observable<Blob> {
    return this._httpClient.get(
      `${environment.api}/imprint/program/${programId}/project/${projectId}/team-certificates`,
      {
        responseType: 'blob',
      }
    );
  }

  /**
   * Helper to handle the file saving
   */
  saveFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
