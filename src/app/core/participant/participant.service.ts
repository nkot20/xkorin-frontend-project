import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, ReplaySubject, tap } from 'rxjs';
import { Profil } from '../profil/profil.types';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Participant, ParticipantCountEvolution, ParticipantEvolutionStatusResponse, ParticipantGrowthRateResponse, ParticipantsByInstitution, ParticipantsByPhaseResponse, ParticipantSelectionRateResponse, SelectedParticipantsCountResponse, SelectionRateComparisonResponse, ParticipantEvolutionByProgramResponse } from './participant.types';
import { Program } from '../program/program.types';


@Injectable({
  providedIn: 'root'
})
export class ParticipantService {
  pathParticipant = 'participant'

  // Store current program ID for assessment flow
  private _currentParticipantId: BehaviorSubject<string | null> =
  new BehaviorSubject<string | null>(null);

  constructor(
    private _httpClient: HttpClient
  ) { 
    const storedParticipantId = localStorage.getItem('currentParticipantId');
    // Initialize _currentParticipantId with the saved ID or null
    this._currentParticipantId = new BehaviorSubject<string | null>(
        storedParticipantId
    );
  }

  
  getParticipantsByProgram(programId: string): Observable<Participant[]> {
    return this._httpClient.get<Participant[]>(environment.api + this.pathParticipant + '/' + 'program' + '/' + programId);
  }

  createParticipantsOnProgram(participantData: any): Observable<any> {
    return this._httpClient.post<Participant>(environment.api + this.pathParticipant + '/' + 'create', participantData);
  }
  
  uploadListParticipantsOnProgram(uploadedParticipants: any[]): Observable<any> {
    return this._httpClient.post<Participant>(environment.api + this.pathParticipant + '/' + 'create-with-list', uploadedParticipants);
  }


  /**
   * Get participants statistics by phase for an institution
   */
  getParticipantsByInstitution(institutionId: string): Observable<ParticipantsByInstitution> {
    return this._httpClient.get<ParticipantsByInstitution>(
      `${environment.api}${this.pathParticipant}/institution/${institutionId}`
    );
  }
  
  /**
   * Get participant count evolution
   */
  getParticipantCountEvolution(institutionId: string): Observable<ParticipantCountEvolution> {
    return this._httpClient.get<ParticipantCountEvolution>(
      `${environment.api}${this.pathParticipant}/institution/${institutionId}/participants/evolution`
    );
  }
  
  /**
   * Get participant count evolution by program
   */
  getParticipantCountEvolutionByProgram(programId: string): Observable<ParticipantEvolutionByProgramResponse> {
    return this._httpClient.get<ParticipantEvolutionByProgramResponse>(
      `${environment.api}${this.pathParticipant}/program/${programId}/participants/evolution`
    );
  }
  
  /**
   * Get participant selection rate
   */
  getParticipantSelectionRate(institutionId: string): Observable<ParticipantSelectionRateResponse> {
    return this._httpClient.get<ParticipantSelectionRateResponse>(
      `${environment.api}${this.pathParticipant}/institution/${institutionId}/participants/selection-rate`
    );
  }

  /**
  * Get global participant selection rate
  */
  getGlobalParticipantSelectionRate(): Observable<ParticipantSelectionRateResponse> {
    return this._httpClient.get<ParticipantSelectionRateResponse>(
      `${environment.api}${this.pathParticipant}/participants/global-selection-rate`
    );
  }
 
  /**
  * Get participant growth rate
  */
  getParticipantGrowthRate(institutionId: string): Observable<ParticipantGrowthRateResponse> {
    return this._httpClient.get<ParticipantGrowthRateResponse>(
      `${environment.api}${this.pathParticipant}/participants/growth-rate/${institutionId}`
    );
  }

  /**
   * Get selected participants count
   */
  getSelectedParticipantsCount(institutionId: string): Observable<SelectedParticipantsCountResponse> {
    return this._httpClient.get<SelectedParticipantsCountResponse>(
      `${environment.api}${this.pathParticipant}/participants/selected/${institutionId}`
    );
  }

  /**
   * Get selection rate comparison
   */
  getSelectionRateComparison(institutionId: string): Observable<SelectionRateComparisonResponse> {
    return this._httpClient.get<SelectionRateComparisonResponse>(
      `${environment.api}${this.pathParticipant}/participants/selection-rate-comparison/${institutionId}`
    );
  }

  /**
   * Get participants by phase
   */
  getParticipantsByPhase(institutionId: string): Observable<ParticipantsByPhaseResponse> {
    return this._httpClient.get<ParticipantsByPhaseResponse>(
      `${environment.api}${this.pathParticipant}/participants/by-phase/${institutionId}`
    );
  }
  
  /**
   * Get participants by phase
   */
  getParticipantsByPhaseForProgram(programId: string): Observable<ParticipantsByPhaseResponse> {
    return this._httpClient.get<ParticipantsByPhaseResponse>(
      `${environment.api}${this.pathParticipant}/participants/by-phase/program/${programId}`
    );
  }

  /**
   * Get participant evolution status
   */
  getParticipantEvolutionStatus(institutionId: string): Observable<ParticipantEvolutionStatusResponse> {
    return this._httpClient.get<ParticipantEvolutionStatusResponse>(
      `${environment.api}${this.pathParticipant}/participants/evolution-status/${institutionId}`
    );
  }
  

  /**
   * Get participants eligibility for a program
   */
  getParticipantsEligibility(programId: string): Observable<any> {
    return this._httpClient.get<any>(
      `${environment.api}${this.pathParticipant}/${programId}/eligibility`
    );
  }

  /**
   * Post result candidature process by threshold
   */
  postResultCandidatureProcessByThreshold(programId: string, data: { threshold: number, sendEmails: boolean }): Observable<any> {
    return this._httpClient.post<any>(
      `${environment.api}${this.pathParticipant}/${programId}/process-by-threshold`,
      data
    );
  }

  /**
   * Get preselected candidates for a program
   */
  getPreselectedCandidates(programId: string): Observable<any> {
    return this._httpClient.get<any>(
      `${environment.api}${this.pathParticipant}/preselected-candidates/${programId}`
    );
  }

}
