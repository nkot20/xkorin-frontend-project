import { Injectable } from '@angular/core';
import {
    BehaviorSubject,
    Observable,
    ReplaySubject,
    tap,
    of,
    switchMap,
} from 'rxjs';
import { Profil } from '../profil/profil.types';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Jury, JuryMembersResponse, CreateJuryMember, NewJuryMembersResponse } from './jury.types';
import { Program } from '../program/program.types';

@Injectable({
    providedIn: 'root',
})
export class JuryService {
    private apiUrl = environment.api;
    pathJury = 'jury';

    // Store current jury ID for assessment flow
    private _currentJuryId: BehaviorSubject<string | null> =
        new BehaviorSubject<string | null>(null);

    private _jurys: ReplaySubject<Jury[]> = new ReplaySubject<Jury[]>();
    private _jury: ReplaySubject<Jury> = new ReplaySubject<Jury>();
    private _pagination: BehaviorSubject<any> = new BehaviorSubject(null);
    private _participants: ReplaySubject<any[]> = new ReplaySubject<any[]>();

    /**
     * Constructor
     */
    constructor(private _httpClient: HttpClient) {
        // Attempt to retrieve the ID from localStorage on startup
        const storedJuryId = localStorage.getItem('currentJuryId');
        // Initialize _currentJuryId with the saved ID or null
        this._currentJuryId = new BehaviorSubject<string | null>(storedJuryId);
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Getter for the program jury
     */
    get programJury(): string {
        return localStorage.getItem('programJury') ?? '';
    }
    // ***************************

    get jurys$(): Observable<Jury[]> {
        return this._jurys.asObservable();
    }

    get jury$(): Observable<Jury> {
        return this._jury.asObservable();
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
    get currentJuryId$(): Observable<string | null> {
        return this._currentJuryId.asObservable();
    }

    // Method to set the current program ID and save it in localStorage
    setCurrentJuryId(id: string): void {
        this._currentJuryId.next(id);
        localStorage.setItem('currentJuryId', id); // Save the ID in localStorage
    }

    // Method to clear the current program ID
    clearCurrentJuryId(): void {
        this._currentJuryId.next(null);
        localStorage.removeItem('currentJuryId'); // Remove the ID from localStorage
    }
    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Accepts a jury invitation
     * @param token Invitation token
     * @returns Observable with the acceptance response
     */

    acceptInvitation(token: string): Observable<any> {
        return this._httpClient
            .post(`${this.apiUrl}jury/invitation/${token}/accept`, {})
            .pipe(
                switchMap((response: any) => {
                    // Store enriched user in local storage

                    localStorage.setItem(
                        'programJury',
                        JSON.stringify(response.data.program)
                    );
                    localStorage.setItem('roleJury', response.data.roles);

                    // Return the full response
                    return of(response);
                })
            );
    }
    // ***************************************************************************

    /**
     * Get jury members by program ID
     * @param programId - The ID of the program
     * @returns Observable<NewJuryMembersResponse>
     */
    getJuryMembersByProgramId(
        programId: string
    ): Observable<NewJuryMembersResponse> {
        return this._httpClient
            .get<NewJuryMembersResponse>(
                environment.api +
                    this.pathJury +
                    '/programs/' +
                    programId +
                    '/jury'
            )
            .pipe(tap((response: NewJuryMembersResponse) => {}));
    }

    /**
     * Create jury member for a program
     * @param programId - The ID of the program
     * @param juryMember - The jury member data
     * @returns Observable<any>
     */
    createJuryMember(programId: string, juryMember: any): Observable<any> {
        return this._httpClient
            .post<any>(
                environment.api +
                    this.pathJury +
                    '/programs/' +
                    programId +
                    '/jury',
                juryMember
            )
            .pipe(tap((response: any) => {}));
    }

    /**
     * Get jury by program ID (legacy method - kept for compatibility)
     * @param programId - The ID of the program
     * @returns Observable<Jury[]>
     */
    getJuryByProgramId(programId: string): Observable<Jury[]> {
        return this._httpClient
            .get<Jury[]>(
                environment.api +
                    this.pathJury +
                    '/program/' +
                    programId +
                    '/jury'
            )
            .pipe(
                tap((response: any) => {
                    this._jurys.next(response);
                })
            );
    }

    /**
     * Create jury by program ID (legacy method - kept for compatibility)
     * @param programId - The ID of the program
     * @returns Observable<Jury[]>
     */
    createJuryByProgramId(programId: string): Observable<Jury[]> {
        return this._httpClient
            .post<Jury[]>(
                environment.api +
                    this.pathJury +
                    '/program/' +
                    programId +
                    '/jury',
                {}
            )
            .pipe(
                tap((response: any) => {
                    this._jurys.next(response);
                })
            );
    }
}
