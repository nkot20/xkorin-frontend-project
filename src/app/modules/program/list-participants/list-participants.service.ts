import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError, forkJoin } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { AuthService } from 'app/core/auth/auth.service';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { Phase } from 'app/core/phase/phase.types';
import { PhaseService } from 'app/core/phase/phase.service';

export interface Participant {
  _id: string;
  email: string;
  tel?: string;
  promoterName: string;
  companyName: string;
  status: string;
  registeredAt: string;
  eligibilityPercentage: number;
  createdAt: string;
  updatedAt: string;
  project: {
    _id: string;
    title: string;
    activitySector: string;
    description: string;
    location: {
      city: string[];
      department: string[];
      region: string[];
      country: string[];
      installationSites: string[];
    };
    marketAvailability: {
      local: boolean;
      departmental: boolean;
      regional: boolean;
      national: boolean;
      international: boolean;
    };
    hasBusinessPlan: boolean;
    financingNeeds: number;
    createdAt: string;
    updatedAt: string;
    __v: number;
  };
  debug: {
    hasProgramProject: boolean;
    projectStepsCount: number;
    programProjectId: string;
  };
  projectStatus: {
    currentStep: {
      _id: string;
      programProjectId: string;
      stepId: string;
      status: string;
      statusStyle: {
        textColor: string;
        backgroundColor: string;
        borderColor: string;
      };
      actions: any[];
      metadata: {
        programStepId: string;
        startDate: string;
        endDate: string;
        durationInDays: number;
      };
      createdAt: string;
      updatedAt: string;
      __v: number;
    };
    allSteps: any[];
  };
  // Computed properties from mapping
  participantPhase?: Phase;
  participantStep?: any;
  participantPhaseId?: string;
  participantStepId?: string;
  phaseName?: string;
  stepName?: string;
}

export interface ParticipantsResponse {
  success: boolean;
  data: Participant[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  filters: {
    programId: string;
    phaseId: string | null;
    stepId: string | null;
    status: string | null;
  };
}

export interface ParticipantsState {
  isLoading: boolean;
  error: string | null;
  participants: Participant[];
  filteredParticipants: Participant[];
  phases: Phase[];
  steps: any[];
  currentPhase: Phase | null;
  currentStep: any | null;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  } | null;
  searchTerm: string;
  statusFilter: string;
  phaseFilter: string;
  stepFilter: string;
  eligibilityThreshold: number;
  programId: string | null;
  isDistributing: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ListParticipantsService {
  private _state = new BehaviorSubject<ParticipantsState>({
    isLoading: false,
    error: null,
    participants: [],
    filteredParticipants: [],
    phases: [],
    steps: [],
    currentPhase: null,
    currentStep: null,
    pagination: null,
    searchTerm: '',
    statusFilter: '',
    phaseFilter: '',
    stepFilter: '',
    eligibilityThreshold: 100,
    programId: null,
    isDistributing: false,
  });

  public readonly state$ = this._state.asObservable();

  constructor(
    private _httpClient: HttpClient,
    private _authService: AuthService,
    private _errorHandlingService: ErrorHandlingService,
    private _phaseService: PhaseService
  ) {}

  loadParticipants(programId: string, phaseId?: string, stepId?: string, status?: string): void {
    this._updateState({ isLoading: true, error: null, programId });

    if (!programId) {
      this._updateState({ isLoading: false, error: 'Program ID not found.' });
      return;
    }

    // Load participants directly from the single API
    this._loadParticipantsData(programId, phaseId, stepId, status);
  }

  private _loadParticipantsData(
    programId: string,
    phaseId?: string,
    stepId?: string,
    status?: string
  ): void {
    const participantsUrl = `${environment.api}participant/program/${programId}`;

    // Note: Backend doesn't support phase/step filtering yet
    // We only send status filter to API, phase/step filtering is done client-side
    const params: any = {};
    if (status) params.status = status;

    // Création des Observables pour chaque requête
    const participants$ = this._httpClient.get<ParticipantsResponse>(participantsUrl, { params });
    const phases$ = this._phaseService.getPhaseWithStep();

    // Utilisation de forkJoin pour attendre que les deux requêtes soient terminées
    forkJoin({
      participantsResponse: participants$,
      phases: phases$,
    })
      .pipe(
        catchError((error) => {
          const processedError = this._errorHandlingService.processError(error);
          this._updateState({ isLoading: false, error: processedError.message });
          return throwError(() => processedError);
        })
      )
      .subscribe(({ participantsResponse, phases }) => {
        if (participantsResponse.success) {
          // Remplacer l'extraction manuelle des phases par les données de l'API
          const { currentPhase, currentStep } = this._findCurrentPhaseAndStep(
            phases,
            phaseId,
            stepId
          );

          // Maintenant, nous devons enrichir les participants avec leur phase et étape
          const participants = this._mapParticipantsData(participantsResponse.data, phases);

          // Si aucun filtre n'est spécifié, utiliser la phase/step courante par défaut
          const currentState = this._state.getValue();
          const shouldSetDefaultFilters =
            !phaseId && !stepId && !currentState.phaseFilter && !currentState.stepFilter;

          let updatedState: any = {
            isLoading: false,
            error: null,
            participants: participants,
            filteredParticipants: participants,
            pagination: participantsResponse.pagination,
            phases: phases, // Utilisez les phases réelles de l'API
            currentPhase: currentPhase,
            currentStep: currentStep,
          };

          // Définir les filtres par défaut sur la phase/step courante
          if (shouldSetDefaultFilters && currentPhase && currentStep) {
            updatedState.phaseFilter = currentPhase._id;
            updatedState.stepFilter = currentStep._id;
          }

          this._updateState(updatedState);

          // Appliquer les filtres après avoir chargé les données
          this.filterParticipants();
        } else {
          this._updateState({
            isLoading: false,
            error: 'Failed to load participants',
          });
        }
      });
  }

  private _findCurrentPhaseAndStep(
    phases: Phase[],
    phaseId?: string,
    stepId?: string
  ): { currentPhase: Phase | null; currentStep: any | null } {
    // Si des filtres sont spécifiés, les utiliser en priorité
    if (phaseId || stepId) {
      const selectedPhase = phaseId
        ? phases.find((p) => p._id === phaseId) || null
        : phases.length > 0
        ? phases[0]
        : null;

      const selectedStep =
        stepId && selectedPhase
          ? selectedPhase.steps?.find((s) => s._id === stepId) || null
          : selectedPhase?.steps?.[0] || null;

      return { currentPhase: selectedPhase, currentStep: selectedStep };
    }

    // Sinon, utiliser la phase/step courante par défaut (isCurrentPhase/isCurrentStep)
    const defaultCurrentPhase =
      phases.find((p) => p.isCurrentPhase) || (phases.length > 0 ? phases[0] : null);

    const defaultCurrentStep =
      defaultCurrentPhase?.steps?.find((s) => s.isCurrentStep) ||
      defaultCurrentPhase?.steps?.[0] ||
      null;

    return {
      currentPhase: defaultCurrentPhase,
      currentStep: defaultCurrentStep,
    };
  }

  private _mapParticipantsData(participants: Participant[], phases: Phase[]): Participant[] {
    return participants.map((participant) => {
      // Récupérez l'ID de l'étape actuelle du participant depuis projectStatus.currentStep.stepId
      const participantStepId = participant.projectStatus?.currentStep?.stepId;

      let participantPhase = null;
      let participantStep = null;

      if (participantStepId) {
        // Parcourez toutes les phases pour trouver l'étape du participant
        for (const phase of phases) {
          const step = phase.steps?.find((s) => s._id === participantStepId);
          if (step) {
            participantPhase = phase;
            participantStep = step;
            break; // Étape trouvée, on peut sortir
          }
        }
      }

      return {
        ...participant,
        // Ajouter les informations de phase/step mappées
        participantPhase: participantPhase,
        participantStep: participantStep,
        participantPhaseId: participantPhase?._id || null,
        participantStepId: participantStepId || null,
        phaseName: participantPhase?.name || 'Unknown Phase',
        stepName: participantStep?.name || 'Unknown Step',
      };
    });
  }

  filterParticipants(): void {
    const currentState = this._state.getValue();
    const {
      participants,
      searchTerm,
      statusFilter,
      phaseFilter,
      stepFilter,
      eligibilityThreshold,
    } = currentState;

    let filtered = [...participants];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (participant) =>
          participant.email.toLowerCase().includes(term) ||
          participant.promoterName.toLowerCase().includes(term) ||
          participant.companyName.toLowerCase().includes(term) ||
          participant.project.title.toLowerCase().includes(term)
      );
    }

    // Status filter
    if (statusFilter) {
      filtered = filtered.filter((participant) => participant.status === statusFilter);
    }

    // Phase filter - using mapped participantPhaseId
    if (phaseFilter) {
      filtered = filtered.filter((participant) => participant.participantPhaseId === phaseFilter);
    }

    // Step filter - using mapped participantStepId
    let selectedStep: any = null;
    if (stepFilter) {
      filtered = filtered.filter((participant) => participant.participantStepId === stepFilter);
      // Trouver le step sélectionné dans la phase courante
      selectedStep = currentState.currentPhase?.steps?.find((s) => s._id === stepFilter);
    }

    // Eligibility threshold filter - only apply if the selected step is "candidature"
    if (selectedStep && selectedStep.name?.toLowerCase().includes('candidature')) {
      filtered = filtered.filter(
        (participant) => Number(participant.eligibilityPercentage) >= eligibilityThreshold
      );
    }

    this._updateState({ filteredParticipants: filtered });
  }

  setSearchTerm(term: string): void {
    this._updateState({ searchTerm: term });
    this.filterParticipants();
  }

  setStatusFilter(status: string): void {
    this._updateState({ statusFilter: status });
    this.filterParticipants();
  }

  setPhaseFilter(phaseId: string): void {
    this._updateState({ phaseFilter: phaseId, stepFilter: '' }); // Reset step when phase changes
    this.filterParticipants(); // Apply client-side filtering
  }

  setStepFilter(stepId: string): void {
    this._updateState({ stepFilter: stepId });
    this.filterParticipants(); // Apply client-side filtering
  }

  changePage(page: number): void {
    const currentState = this._state.getValue();
    if (currentState.pagination && page >= 1 && page <= currentState.pagination.totalPages) {
      this._updateState({
        pagination: { ...currentState.pagination, currentPage: page },
      });
      // Reload data for new page
      this.loadParticipants(
        currentState.participants[0]?._id || '',
        currentState.phaseFilter || undefined,
        currentState.stepFilter || undefined,
        currentState.statusFilter || undefined
      );
    }
  }

  setEligibilityThreshold(threshold: number): void {
    this._updateState({ eligibilityThreshold: threshold });
    this.filterParticipants();
  }

  retryLoad(programId: string): void {
    this.loadParticipants(programId);
  }

  // Distribute results to participants based on eligibility threshold
  distributeResults(
    programId: string,
    threshold: number,
    sendEmails: boolean = true
  ): Observable<any> {
    // Set loading state
    this._updateState({ isDistributing: true, error: null });

    const url = `${environment.api}participant/${programId}/process-by-threshold`;
    const body = {
      threshold: threshold,
      sendEmails: sendEmails,
    };

    return this._httpClient.post(url, body).pipe(
      tap(() => {
        // Clear loading state on success
        this._updateState({ isDistributing: false });
      }),
      catchError((error) => {
        const processedError = this._errorHandlingService.processError(error);
        this._updateState({
          isDistributing: false,
          error: processedError.message,
        });
        return throwError(() => processedError);
      })
    );
  }

  private _updateState(patch: Partial<ParticipantsState>): void {
    this._state.next({ ...this._state.getValue(), ...patch });
  }
}
