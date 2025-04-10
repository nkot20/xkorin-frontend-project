import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
    BehaviorSubject,
    Observable,
    catchError,
    finalize,
    of,
    tap,
} from 'rxjs';
import { environment } from 'environments/environment';

export interface Program {
    id: string;
    name: string;
    status: string;
    acronym: string;
    description: string;
    numberOfParticipants: number;
    amount: number;
    endDate: string;
    logoProgram?: string;
    sectors?: string[]; // Ajouté pour compatibilité avec l'interface existante
}

export interface ProgramState {
    programs: Program[];
    loading: boolean;
    error: string | null;
}

@Injectable({
    providedIn: 'root',
})
export class ProgramSmeService {
    private apiUrl = environment.api;

    // État initial
    private initialState: ProgramState = {
        programs: [],
        loading: false,
        error: null,
    };

    // BehaviorSubject pour gérer l'état
    private programState = new BehaviorSubject<ProgramState>(this.initialState);

    // Observable public pour les composants
    public programState$ = this.programState.asObservable();

    constructor(private http: HttpClient) {}

    // Récupérer les programmes ouverts
    getOpenPrograms(): void {
        // Mettre à jour l'état loading
        this.updateState({ loading: true });

        this.http
            .get<Program[]>(`${this.apiUrl}program/open-programs`)
            .pipe(
                tap((programs) => {
                    this.updateState({ programs, loading: false, error: null });
                }),
                catchError((error) => {
                    console.error('Error fetching programs:', error);
                    this.updateState({
                        error: 'Failed to load programs',
                        loading: false,
                    });
                    return of([]);
                }),
                finalize(() => {
                    // Garantir que loading est terminé même en cas d'erreur
                    this.updateState({ loading: false });
                })
            )
            .subscribe();
    }

    // Mettre à jour l'état
    private updateState(newState: Partial<ProgramState>): void {
        this.programState.next({
            ...this.programState.value,
            ...newState,
        });
    }
}
