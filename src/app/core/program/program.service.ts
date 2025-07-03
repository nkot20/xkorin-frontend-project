import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, ReplaySubject, tap } from 'rxjs';
import { Profil } from '../profil/profil.types';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Program, DemographicStatsResponse, PhasesWithStepsByProgramIdResponse, ProgramParticipantsByPhaseAndStepResponse, AllocatedToEstimatedRatioResponse, ActiveProgramCountResponse } from './program.types';

@Injectable({
    providedIn: 'root',
})
export class ProgramService {
    pathProgram = 'program';

    // Store current program ID for assessment flow
    private _currentProgramId: BehaviorSubject<string | null> =
        new BehaviorSubject<string | null>(null);

    private _programs: ReplaySubject<Program[]> = new ReplaySubject<
        Program[]
    >();
    private _program: ReplaySubject<Program> = new ReplaySubject<Program>();
    private _pagination: BehaviorSubject<any> = new BehaviorSubject(null);
    private _participants: ReplaySubject<any[]> = new ReplaySubject<any[]>();

    /**
     * Constructor
     */
    constructor(private _httpClient: HttpClient) {
        // Attempt to retrieve the ID from localStorage on startup
        const storedProgramId = localStorage.getItem('currentProgramId');
        // Initialize _currentProgramId with the saved ID or null
        this._currentProgramId = new BehaviorSubject<string | null>(
            storedProgramId
        );
    }

    get programs$(): Observable<Program[]> {
        return this._programs.asObservable();
    }

    get program$(): Observable<Program> {
        return this._program.asObservable();
    }

    get participants$(): Observable<any[]> {
        return this._participants.asObservable();
    }

    get pagination$(): BehaviorSubject<any> {
        return this._pagination;
    }

    set pagination$(value: BehaviorSubject<any>) {
        this._pagination = value;
    }

    // Getter to retrieve the current program ID
    get currentProgramId$(): Observable<string | null> {
        return this._currentProgramId.asObservable();
    }

    // Method to set the current program ID and save it in localStorage
    setCurrentProgramId(id: string): void {
        this._currentProgramId.next(id);
        localStorage.setItem('currentProgramId', id); // Save the ID in localStorage
    }

    // Method to clear the current program ID
    clearCurrentProgramId(): void {
        this._currentProgramId.next(null);
        localStorage.removeItem('currentProgramId'); // Remove the ID from localStorage
    }

    // get program detail by code
    getProgramDetailsByCode(code): Observable<Program> {
        return this._httpClient
            .get<Program>(
                environment.api + this.pathProgram + '/detailsByCode/' + code
            )
            .pipe(
                tap((response: any) => {
                    this._program.next(response);
                })
            );
    }

    getProgramsByInstitutionId(page: number = 0, size: number = 10, sort: string = 'creation_date', order: 'asc' | 'desc' | '' = 'asc', search: string = '', institutionId): Observable<Program[]> {
        return this._httpClient.get<Program[]>(environment.api + this.pathProgram + '/' + institutionId, {
            params: {
                page: page,
                limit: size,
                sort,
                order,
                search,
            }
        }).pipe(
            tap((response: any) => {
                this._programs.next(response.programs);
                this._pagination.next(response.pagination);
            }),
        );
    }

    getProgramsByInstitutionIdWithoutPagination(institutionId: string): Observable<Program[]> {
        return this._httpClient.get<Program[]>(
          `${environment.api}${this.pathProgram}/${institutionId}/no-pagination`
        );
    }

    getAllPrograms(): Observable<Program[]> {
        return this._httpClient.get<Program[]>(environment.api + this.pathProgram).pipe(
            tap((response: any) => {
                this._programs.next(response);
            }),
        );
    }

    createProgram(payload: any): Observable<any> {
        return this._httpClient.post<any>(environment.api + 'program-setup/complete', payload);
    }

    
    /**
     * Create program with FormData (for file uploads)
     */
    createProgramWithFormData(formData: FormData): Observable<any> {
        return this._httpClient.post<any>(environment.api + 'program-setup/complete', formData);
    }

    //AffiliedProgramsByUsagerId
    getAffiliatedProgramsByUsagerId(usagerId: string): Observable<any> {
      return this._httpClient.get<Program[]>(environment.api + this.pathProgram + '/' +  'affiliatedProgramsByUsagerId/' + usagerId).pipe(
          tap((programs: Program[]) => {
              this._programs.next(programs);
          }),
      );
    }

    // /front-office/exam/programs/_id/users/confidence-index
    confidenceIndex(institutionId: string): Observable<Program[]> {
      return this._httpClient.get<Program[]>(environment.api + this.pathProgram + '/' +  'affiliatedProgramsByUsagerId/' + institutionId).pipe(
          tap((programs: Program[]) => {
              this._programs.next(programs);
          }),
      );
    }



    //Not used//
    updateProgram(id: string, payload): Observable<Program> {
        return this._httpClient.patch<Program>(environment.api + this.pathProgram + '/update/' + id, payload);
    }

    archivedProgram(id): Observable<any> {
        return this._httpClient.patch<any>(environment.api + this.pathProgram + '/archived/' + id, null);
    }

    getProgramDetails(programId: String): Observable<Program> {
        return this._httpClient.get<Program>(environment.api + this.pathProgram + '/details/' + programId).pipe(
            tap((response: any) => {
                this._program.next(response);
            }),
        );
    }

    getProgramDetailsWithParticipants(id): Observable<Program> {
        return this._httpClient.get<Program>(environment.api + this.pathProgram + '/details-participants/' + id);
    }

    getProgramsParticipants(
        programId: string,
        page: number = 0,
        size: number = 10,
        sort: string = 'creation_date',
        order: 'asc' | 'desc' | '' = 'asc',
        search: string = ''
      ): Observable<any[]> {
        return this._httpClient.get<any[]>(`${environment.api}${this.pathProgram}/participants/list/${programId}`, {
          params: {
            page: page.toString(),
            limit: size.toString(),
            sort,
            order,
            search,
          }
        }).pipe(
          tap((response: any) => {
            
          })
        );
    }

    /**
     * Get demographic statistics for a program
     */
    getDemographicStats(programId: string): Observable<DemographicStatsResponse> {
        return this._httpClient.get<DemographicStatsResponse>(`${environment.api}${this.pathProgram}/${programId}/demographic-stats`);
    }

    /**
     * Get phases with steps by program ID
     */
    getPhasesWithStepsByProgramId(programId: string): Observable<PhasesWithStepsByProgramIdResponse> {
        return this._httpClient.get<PhasesWithStepsByProgramIdResponse>(`${environment.api}${this.pathProgram}/${programId}/phases-with-steps`);
    }
    
    /**
     * Get phases with steps by program ID
     */
    getPhaseProgram(programId: string): Observable<PhasesWithStepsByProgramIdResponse> {
        return this._httpClient.get<PhasesWithStepsByProgramIdResponse>(`${environment.api}${this.pathProgram}/${programId}/phases`);
    }

    /**
     * Get program participants by phase and step NOT USED
     */
    getProgramParticipantsByPhaseAndStep(programId: string): Observable<ProgramParticipantsByPhaseAndStepResponse> {
        return this._httpClient.get<ProgramParticipantsByPhaseAndStepResponse>(`${environment.api}${this.pathProgram}/${programId}/participants-stats`);
    }

    /**
     * Get allocated to estimated ratio NOT USED
     */
    getAllocatedToEstimatedRatio(programId: string): Observable<AllocatedToEstimatedRatioResponse> {
        return this._httpClient.get<AllocatedToEstimatedRatioResponse>(`${environment.api}${this.pathProgram}/ratio/allocated-needs/${programId}`);
    }
    
    /**
     * Get active program count NOT USED
     */
    getActiveProgramCount(): Observable<ActiveProgramCountResponse> {
        return this._httpClient.get<ActiveProgramCountResponse>(`${environment.api}${this.pathProgram}/active-count`);
    }
    
    

}
