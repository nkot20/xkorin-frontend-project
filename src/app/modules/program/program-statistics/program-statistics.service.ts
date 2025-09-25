import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from 'environments/environment';
import { AuthService } from 'app/core/auth/auth.service';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';

// Define a clear structure for the program statistics state
export interface ProgramStatisticsState {
  isLoading: boolean;
  error: string | null;
  statistics: ProgramStatistics | null;
  genderDistribution: GenderDistribution | null;
  activitySectorDistribution: ActivitySectorDistribution | null;
  resourcesAndFunding: ResourcesAndFunding | null;
  globalScore: GlobalScore | null;
  imprintScoresDistribution: ImprintScoresDistribution | null;
}

export interface ResourcesAndFunding {
  mediumNeed: {
    amount: number;
    description: string;
  };
  consumptionRate: {
    percentage: number;
    description: string;
  };
  budgetaryConsumption: {
    budgetAllocated: number;
    budgetUsed: number;
    description: string;
  };
  summary: {
    totalProjects: number;
    totalResources: number;
    totalEstimatedFromItems: number;
    totalAudited: number;
    totalAllowed: number;
  };
}

export interface GlobalScore {
  programScore: {
    current: number;
    maximum: number;
    percentage: number;
  };
  globalAverage: {
    percentage: number;
  };
  comparison: {
    differencePoints: number;
    performanceDifference: number;
    isAboveAverage: boolean;
  };
  summary: {
    totalExams: number;
    completedExams: number;
    validScores: number;
  };
}

export interface ImprintScoresDistribution {
  programName: string;
  totalProgramScores: number;
  totalXkorinScores: number;
  distribution: {
    program: {
      Explorer: number;
      Bronze: number;
      Silver: number;
      Crystal: number;
      Gold: number;
      Diamond: number;
      Ultimate: number;
    };
    xkorinAverage: {
      Explorer: number;
      Bronze: number;
      Silver: number;
      Crystal: number;
      Gold: number;
      Diamond: number;
      Ultimate: number;
    };
  };
  chartData: ChartDataItem[];
  summary: {
    programTopCategory: {
      category: string;
      percentage: number;
    };
    xkorinTopCategory: {
      category: string;
      percentage: number;
    };
  };
}

export interface ChartDataItem {
  category: string;
  program: number;
  xkorinAverage: number;
}

export interface ActivitySectorDistribution {
  total: number;
  distribution: ActivitySectorItem[];
  sectors: ActivitySectorItem[];
  topSector: {
    title: {
      fr: string;
      en: string;
    };
    percentage: number;
  };
}

export interface ActivitySectorItem {
  sectorId: string;
  sectorTitle: {
    fr: string;
    en: string;
  };
  count: number;
  percentage: number;
  color: string;
  projects: {
    id: string;
    title: string;
  }[];
}

export interface GenderDistribution {
  male: number;
  female: number;
  other: number;
  total: number;
  distribution: GenderDistributionItem[];
}

export interface GenderDistributionItem {
  label: string;
  count: number;
  percentage: number;
  color: string;
}

export interface ProgramStatistics {
  applicationsReceived: number;
  approvedApplications: number;
  allocatedResource: {
    amount: number;
  };
  programCompletionScore: number;
  programDetails: {
    name: string;
    code: string;
    status: string;
    category: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class ProgramStatisticsService {
  // A private BehaviorSubject to hold the current state
  private _state = new BehaviorSubject<ProgramStatisticsState>({
    isLoading: false,
    error: null,
    statistics: null,
    genderDistribution: null,
    activitySectorDistribution: null,
    resourcesAndFunding: null,
    globalScore: null,
    imprintScoresDistribution: null,
  });

  // A public observable for components to subscribe to
  public readonly state$ = this._state.asObservable();

  constructor(
    private _httpClient: HttpClient,
    private _authService: AuthService,
    private _errorHandlingService: ErrorHandlingService
  ) {}

  // Main public method to load program statistics data
  loadProgramStatistics(programId: string): void {
    this._updateState({ isLoading: true, error: null });

    if (!programId) {
      this._updateState({ isLoading: false, error: 'Program ID not found.' });
      return;
    }

    const statsUrl = `${environment.api}program-stats/stats/${programId}`;

    this._httpClient
      .get<{ success: boolean; data: ProgramStatistics }>(statsUrl)
      .pipe(
        catchError((error) => {
          const processedError = this._errorHandlingService.processError(error);
          this._updateState({ isLoading: false, error: processedError.message });
          return throwError(() => processedError);
        })
      )
      .subscribe((statsResponse) => {
        if (statsResponse.success) {
          // Load gender distribution, activity sector distribution, resources, global score and imprint scores after stats are loaded
          this._loadGenderDistribution(programId, statsResponse.data);
          this._loadActivitySectorDistribution(programId, statsResponse.data);
          this._loadResourcesAndFunding(programId, statsResponse.data);
          this._loadGlobalScore(programId, statsResponse.data);
          this._loadImprintScoresDistribution(programId, statsResponse.data);
        } else {
          this._updateState({
            isLoading: false,
            error: 'Failed to load program statistics',
          });
        }
      });
  }

  private _loadGenderDistribution(programId: string, statistics: ProgramStatistics): void {
    const genderUrl = `${environment.api}program-stats/gender-distribution/${programId}`;

    this._httpClient
      .get<{ success: boolean; data: GenderDistribution }>(genderUrl)
      .pipe(
        catchError((error) => {
          const processedError = this._errorHandlingService.processError(error);
          this._updateState({ isLoading: false, error: processedError.message });
          return throwError(() => processedError);
        })
      )
      .subscribe((genderResponse) => {
        this._updateState({
          isLoading: false,
          error: null,
          statistics: statistics,
          genderDistribution: genderResponse.success ? genderResponse.data : null,
        });
      });
  }

  private _loadActivitySectorDistribution(programId: string, statistics: ProgramStatistics): void {
    const activitySectorUrl = `${environment.api}program-stats/activity-sector-distribution/${programId}`;

    this._httpClient
      .get<{ success: boolean; data: ActivitySectorDistribution }>(activitySectorUrl)
      .pipe(
        catchError((error) => {
          const processedError = this._errorHandlingService.processError(error);
          this._updateState({ isLoading: false, error: processedError.message });
          return throwError(() => processedError);
        })
      )
      .subscribe((activitySectorResponse) => {
        this._updateState({
          isLoading: false,
          error: null,
          statistics: statistics,
          activitySectorDistribution: activitySectorResponse.success
            ? activitySectorResponse.data
            : null,
        });
      });
  }

  private _loadResourcesAndFunding(programId: string, statistics: ProgramStatistics): void {
    const resourcesUrl = `${environment.api}program-stats/resources/${programId}`;

    this._httpClient
      .get<{ success: boolean; data: ResourcesAndFunding }>(resourcesUrl)
      .pipe(
        catchError((error) => {
          const processedError = this._errorHandlingService.processError(error);
          this._updateState({ isLoading: false, error: processedError.message });
          return throwError(() => processedError);
        })
      )
      .subscribe((resourcesResponse) => {
        this._updateState({
          isLoading: false,
          error: null,
          statistics: statistics,
          resourcesAndFunding: resourcesResponse.success ? resourcesResponse.data : null,
        });
      });
  }

  private _loadGlobalScore(programId: string, statistics: ProgramStatistics): void {
    const globalScoreUrl = `${environment.api}program-stats/global-score/${programId}`;

    this._httpClient
      .get<{ success: boolean; data: GlobalScore }>(globalScoreUrl)
      .pipe(
        catchError((error) => {
          const processedError = this._errorHandlingService.processError(error);
          this._updateState({ isLoading: false, error: processedError.message });
          return throwError(() => processedError);
        })
      )
      .subscribe((globalScoreResponse) => {
        this._updateState({
          isLoading: false,
          error: null,
          statistics: statistics,
          globalScore: globalScoreResponse.success ? globalScoreResponse.data : null,
        });
      });
  }

  private _loadImprintScoresDistribution(programId: string, statistics: ProgramStatistics): void {
    const imprintScoresUrl = `${environment.api}program-stats/imprint-scores-distribution/${programId}`;

    this._httpClient
      .get<{ success: boolean; data: ImprintScoresDistribution }>(imprintScoresUrl)
      .pipe(
        catchError((error) => {
          const processedError = this._errorHandlingService.processError(error);
          this._updateState({ isLoading: false, error: processedError.message });
          return throwError(() => processedError);
        })
      )
      .subscribe((imprintScoresResponse) => {
        this._updateState({
          isLoading: false,
          error: null,
          statistics: statistics,
          imprintScoresDistribution: imprintScoresResponse.success
            ? imprintScoresResponse.data
            : null,
        });
      });
  }

  // Method to retry loading data
  retryLoad(programId: string): void {
    this.loadProgramStatistics(programId);
  }

  // Helper method to update the state
  private _updateState(patch: Partial<ProgramStatisticsState>): void {
    this._state.next({ ...this._state.getValue(), ...patch });
  }
}
