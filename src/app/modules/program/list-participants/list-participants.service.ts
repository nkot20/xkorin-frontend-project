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
  programProject: {
    _id: string;
    programId: string;
    projectId: string;
    initialIndex: any;
    auditedIndex: any;
    lastIndex: any;
    phases_status: any[];
    formData: any;
    audits: any[];
    createdAt: string;
    updatedAt: string;
    __v: number;
  };
  currentProjectStep: {
    stepId: string;
    stepName: string;
    phaseId: string;
    phaseName: string;
    phaseNumber: number;
    status: string;
    statusStyle: {
      textColor: string;
      backgroundColor: string;
      borderColor: string;
    };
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
  currentPhase: {
    _id: string;
    name: string;
    number: number;
  };
  currentStep: {
    _id: string;
    name: string;
  };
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
  isUploading: boolean;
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
    isUploading: false,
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

    // Create Observables for each request
    const participants$ = this._httpClient.get<ParticipantsResponse>(participantsUrl, { params });
    const phases$ = this._phaseService.getPhaseWithStep();

    // Use forkJoin to wait for both requests to complete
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
          // Map participants with their phase and step data from currentProjectStep
          const participants = this._mapParticipantsData(participantsResponse.data, phases);

          // Find current phase and step based on filters or API data
          const { currentPhase, currentStep } = this._findCurrentPhaseAndStep(
            phases,
            participantsResponse.currentPhase,
            participantsResponse.currentStep,
            phaseId,
            stepId
          );

          // If no filters are specified, use the default current phase/step
          const currentState = this._state.getValue();
          const shouldSetDefaultFilters =
            !phaseId && !stepId && !currentState.phaseFilter && !currentState.stepFilter;

          let updatedState: any = {
            isLoading: false,
            error: null,
            participants: participants,
            filteredParticipants: participants,
            pagination: participantsResponse.pagination,
            phases: phases, // Use the complete phases list from API
            currentPhase: currentPhase,
            currentStep: currentStep,
          };

          // Set default filters to the current phase/step
          if (shouldSetDefaultFilters && currentPhase && currentStep) {
            updatedState.phaseFilter = currentPhase._id;
            updatedState.stepFilter = currentStep._id;
          }

          this._updateState(updatedState);

          // Apply filters after loading the data
          this.filterParticipants();
        } else {
          this._updateState({
            isLoading: false,
            error: 'Failed to load participants',
          });
        }
      });
  }

  private _mapParticipantsData(participants: Participant[], phases: Phase[]): Participant[] {
    return participants.map((participant) => {
      // Use currentProjectStep data directly from the API response
      const currentStep = participant.currentProjectStep;

      // Extract phase and step information from currentProjectStep
      const participantPhaseId = currentStep?.phaseId || null;
      const participantStepId = currentStep?.stepId || null;
      const phaseName = currentStep?.phaseName || 'Unknown Phase';
      const stepName = currentStep?.stepName || 'Unknown Step';

      // Find the corresponding phase and step objects from the complete phases list
      let participantPhase = null;
      let participantStep = null;

      if (participantPhaseId && participantStepId) {
        // Find the phase in the complete phases list
        participantPhase = phases.find((p) => p._id === participantPhaseId) || null;

        // Find the step in the phase's steps
        if (participantPhase) {
          participantStep =
            participantPhase.steps?.find((s) => s._id === participantStepId) || null;
        }
      }

      return {
        ...participant,
        // Add mapped phase/step information for compatibility with existing logic
        participantPhaseId: participantPhaseId,
        participantStepId: participantStepId,
        phaseName: phaseName,
        stepName: stepName,
        // Include the full phase and step objects for potential future use
        participantPhase: participantPhase,
        participantStep: participantStep,
      };
    });
  }

  private _findCurrentPhaseAndStep(
    phases: Phase[],
    apiCurrentPhase: any,
    apiCurrentStep: any,
    phaseId?: string,
    stepId?: string
  ): { currentPhase: Phase | null; currentStep: any | null } {
    let currentPhase: Phase | null = null;
    let currentStep: any | null = null;

    // If phaseId is provided, find that specific phase
    if (phaseId) {
      currentPhase = phases.find((p) => p._id === phaseId) || null;
    } else {
      // Otherwise, find the current phase from API data
      currentPhase = phases.find((p) => p._id === apiCurrentPhase?._id) || phases[0] || null;
    }

    // If stepId is provided and we have a current phase, find that specific step
    if (stepId && currentPhase) {
      currentStep = currentPhase.steps?.find((s) => s._id === stepId) || null;
    } else if (currentPhase) {
      // Otherwise, find the current step from API data
      currentStep =
        currentPhase.steps?.find((s) => s._id === apiCurrentStep?._id) ||
        currentPhase.steps?.[0] ||
        null;
    }

    return { currentPhase, currentStep };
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
      // Find the selected step in the current phase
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

  // *********************************** Upload participants list ***********************************
  bulkImport(programId: string, file: File): Observable<any> {
    this._updateState({ isUploading: true, error: null });

    const formData = new FormData();
    formData.append('file', file); // The backend usually expects the key 'file'

    const url = `${environment.api}participant/bulk-import/${programId}`;

    return this._httpClient.post(url, formData).pipe(
      tap(() => {
        this._updateState({ isUploading: false });
      }),
      catchError((error) => {
        const processedError = this._errorHandlingService.processError(error);
        this._updateState({
          isUploading: false,
          error: processedError.message,
        });
        return throwError(() => processedError);
      })
    );
  }
}
