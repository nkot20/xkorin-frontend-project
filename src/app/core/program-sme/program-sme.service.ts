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
import { Program } from './program-sme.types';
import { EligibilityCriteria } from '../eligibility-criteria/eligibility-criteria.types';
import { AssessmentCriteria } from '../assessment-criteria/assessment-criteria.types';
import { Phase } from '../phase/phase.types';

export interface ProgramDetails {
    program: Program;
    eligibilityCriteria: EligibilityCriteria[];
    assessmentCriteria: AssessmentCriteria[];
    phases: Phase[];
    imprints: any[];
    institution: any;
    targetInstitution: any;
}

// program-sme.service.ts
export interface ProgramState {
    programs: Program[];
    programDetails: ProgramDetails | null;
    listLoading: boolean; // ← Changé
    detailsLoading: boolean; // ← Nouveau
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
        programDetails: null,
        listLoading: false,
        detailsLoading: false,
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
        this.updateState({ listLoading: true });

        this.http
            .get<Program[]>(`${this.apiUrl}program/open-programs`)
            .pipe(
                tap((programs) => {
                    this.updateState({
                        programs,
                        listLoading: false,
                        error: null,
                    });
                }),
                catchError((error) => {
                    console.error('Error fetching programs:', error);
                    this.updateState({
                        error: 'Failed to load programs',
                        listLoading: false,
                    });
                    return of([]);
                }),
                finalize(() => {
                    // Garantir que loading est terminé même en cas d'erreur
                    this.updateState({ listLoading: false });
                })
            )
            .subscribe();
    }

    // Récupérer les détails d'un programme spécifique
    getProgramDetails(programId: string): void {
        // Réinitialiser les détails et activer le chargement
        this.updateState({ programDetails: null, detailsLoading: true });

        this.http
            .get<ProgramDetails>(`${this.apiUrl}program/details/${programId}`)
            .pipe(
                tap((programDetails) => {
                    this.updateState({
                        programDetails,
                        detailsLoading: false,
                        error: null,
                    });
                }),
                catchError((error) => {
                    console.error('Error fetching program details:', error);
                    this.updateState({
                        error: 'Failed to load program details',
                        detailsLoading: false,
                    });
                    return of(null);
                }),
                finalize(() => {
                    this.updateState({ detailsLoading: false });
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

export { Program };
