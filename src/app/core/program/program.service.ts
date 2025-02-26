import { Injectable } from '@angular/core';
import {BehaviorSubject, Observable, ReplaySubject, tap} from "rxjs";
import {Profil} from "../profil/profil.types";
import {HttpClient} from "@angular/common/http";
import {environment} from "../../../environments/environment";
import {Program} from "./program.types";

@Injectable({
  providedIn: 'root'
})
export class ProgramService {

    pathProgram = '/program'
    pathcreateProgram = 'program'
    exam = '/exam'

    private readonly _programs: ReplaySubject<Program[]> = new ReplaySubject<Program[]>();
    private readonly _program: ReplaySubject<Program> = new ReplaySubject<Program>();
    private _pagination: BehaviorSubject<any> = new BehaviorSubject(null);
    private readonly _participants: ReplaySubject<any[]> = new ReplaySubject<any[]>();

    /**
     * Constructor
     */
    constructor(private readonly _httpClient: HttpClient)
    {
    }

    //Getters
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

    //API Methods
    getProgramsByInstitutionId(
        institutionId: string,
        page: number = 0,
        size: number = 10,
        sort: string = 'createdAt',
        order: 'asc' | 'desc' = 'desc',
        search: string = ''
      ): Observable<any> {
        return this._httpClient.get<any>(`${environment.api}${this.pathProgram}/${institutionId}`, {
          params: {
            page: page.toString(),
            limit: size.toString(),
            sort,
            order,
            search
          }
        }).pipe(
          tap((response: any) => {
            this._programs.next(response.programs);
            this._pagination.next(response.pagination);
          })
        );
      }

    getProgramsByInstitutionIdWithoutPagination(institutionId: string): Observable<Program[]> {
        return this._httpClient.get<Program[]>(environment.api + this.pathProgram + '/' + institutionId + '/no-pagination').pipe(
            tap((programs: Program[]) => {
                this._programs.next(programs);
            }),
        );
    }

    getProgramById(programId: string): Observable<Program> {
        return this._httpClient.get<Program>(
          `${environment.api}${this.pathProgram}/details/${programId}`
        ).pipe(
          tap((program: Program) => {
            this._program.next(program);
          })
        );
    }

    getProgramByCode(code: string): Observable<Program> {
        return this._httpClient.get<Program>(
          `${environment.api}${this.pathProgram}/detailsByCode/${code}`
        ).pipe(
          tap((program: Program) => {
            this._program.next(program);
          })
        );
    }

    //Not used//
    getAllPrograms(): Observable<Program[]> {
        return this._httpClient.get<Program[]>(environment.api + this.pathProgram).pipe(
            tap((programs: Program[]) => {
                this._programs.next(programs);
            }),
        );
    }

    createProgram(payload: Partial<Program>, institutionId: string): Observable<Program> {
        return this._httpClient.post<Program>(
          `${environment.api}${this.pathcreateProgram}/create/${institutionId}`,
          payload
        ).pipe(
          tap((program: Program) => {
            // Refresh the programs list after creation
            this.getProgramsByInstitutionId(institutionId);
          })
        );
    }

    //AffiliedProgramsByUsagerId
    getAffiliatedProgramsByUsagerId(usagerId: string): Observable<any> {
      return this._httpClient.get<Program[]>(environment.api + this.pathProgram + '/' +  'affiliatedProgramsByUsagerId/' + usagerId).pipe(
          tap((programs: Program[]) => {
              this._programs.next(programs);
          }),
      );
    }

    // /front-office/exam/programs/669519b09fe0fbcbcff9a469/users/confidence-index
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

    archivedProgram(id: string): Observable<any> {
        return this._httpClient.patch<any>(environment.api + this.pathProgram + '/archived/' + id, null);
    }

    getProgramDetails(id: string): Observable<Program> {
        return this._httpClient.get<Program>(environment.api + this.pathProgram + '/details/' + id).pipe(
            tap((response: any) => {
                this._program.next(response);
            }),
        );
    }

    getProgramDetailsWithParticipants(id: string): Observable<Program> {
        return this._httpClient.get<Program>(environment.api + this.pathProgram + '/details-participants/' + id);
    }

    getProgramsParticipants(page: number = 0, size: number = 10, sort: string = 'creation_date', order: 'asc' | 'desc' | '' = 'asc', search: string = '', programId): Observable<any[]> {
        return this._httpClient.get<any[]>(environment.api + this.pathProgram + '/participants/list/' + programId, {
            params: {
                page: page,
                limit: size,
                sort,
                order,
                search,
            }
        }).pipe(
            tap((response: any) => {
                console.log(response)
                this._participants.next(response.participants);
                this._pagination.next(response.pagination);
            }),
        );
    }
}
