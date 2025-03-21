import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, ReplaySubject, tap } from 'rxjs';
import { Profil } from '../profil/profil.types';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Program } from './program.types';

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
        // Essayer de récupérer l'ID depuis localStorage au démarrage
        const storedProgramId = localStorage.getItem('currentProgramId');
        // Initialiser _currentProgramId avec l'ID sauvegardé ou null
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

    // Getter pour récupérer l'ID du programme courant
    get currentProgramId$(): Observable<string | null> {
        return this._currentProgramId.asObservable();
    }

    // Méthode pour définir l'ID du programme courant et le sauvegarder dans localStorage
    setCurrentProgramId(id: string): void {
        this._currentProgramId.next(id);
        localStorage.setItem('currentProgramId', id); // Sauvegarder l'ID dans localStorage
    }

    // Méthode pour effacer l'ID du programme courant
    clearCurrentProgramId(): void {
        this._currentProgramId.next(null);
        localStorage.removeItem('currentProgramId'); // Effacer l'ID de localStorage
    }

    getProgramsByInstitutionId(
        page: number = 0,
        size: number = 10,
        sort: string = 'creation_date',
        order: 'asc' | 'desc' | '' = 'asc',
        search: string = '',
        institutionId
    ): Observable<Program[]> {
        return this._httpClient
            .get<Program[]>(
                environment.api + this.pathProgram + '/' + institutionId,
                {
                    params: {
                        page: page,
                        limit: size,
                        sort,
                        order,
                        search,
                    },
                }
            )
            .pipe(
                tap((response: any) => {
                    this._programs.next(response.programs);
                    this._pagination.next(response.pagination);
                })
            );
    }

    getProgramsByInstitutionIdWithoutPagination(
        institutionId
    ): Observable<Program[]> {
        return this._httpClient
            .get<Program[]>(
                environment.api +
                    this.pathProgram +
                    '/' +
                    institutionId +
                    '/no-pagination'
            )
            .pipe(
                tap((response: any) => {
                    this._programs.next(response);
                })
            );
    }

    getAllPrograms(): Observable<Program[]> {
        return this._httpClient
            .get<Program[]>(environment.api + this.pathProgram)
            .pipe(
                tap((response: any) => {
                    this._programs.next(response);
                })
            );
    }

    createProgram(payload): Observable<Program> {
        return this._httpClient.post<Program>(
            environment.api + this.pathProgram + '/create',
            payload
        );
    }

    updateProgram(id, payload): Observable<Program> {
        return this._httpClient.patch<Program>(
            environment.api + this.pathProgram + '/update/' + id,
            payload
        );
    }

    archivedProgram(id): Observable<any> {
        return this._httpClient.patch<any>(
            environment.api + this.pathProgram + '/archived/' + id,
            null
        );
    }

    getProgramDetails(id): Observable<Program> {
        return this._httpClient
            .get<Program>(environment.api + this.pathProgram + '/details/' + id)
            .pipe(
                tap((response: any) => {
                    this._program.next(response);
                })
            );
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

    getProgramDetailsWithParticipants(id): Observable<Program> {
        return this._httpClient.get<Program>(
            environment.api + this.pathProgram + '/details-participants/' + id
        );
    }

    getProgramsParticipants(
        page: number = 0,
        size: number = 10,
        sort: string = 'creation_date',
        order: 'asc' | 'desc' | '' = 'asc',
        search: string = '',
        programId
    ): Observable<any[]> {
        return this._httpClient
            .get<any[]>(
                environment.api +
                    this.pathProgram +
                    '/participants/list/' +
                    programId,
                {
                    params: {
                        page: page,
                        limit: size,
                        sort,
                        order,
                        search,
                    },
                }
            )
            .pipe(
                tap((response: any) => {
                    console.log(response);
                    this._participants.next(response.participants);
                    this._pagination.next(response.pagination);
                })
            );
    }
}
