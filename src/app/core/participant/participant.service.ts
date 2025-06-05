import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, ReplaySubject, tap } from 'rxjs';
import { Profil } from '../profil/profil.types';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Participant, ParticipantsByPhaseResponse } from './participant.types';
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

  
  getParticipantsByProgram(programId: string): Observable<Participant> {
    return this._httpClient.get<Participant>(environment.api + this.pathParticipant + '/' + 'program' + '/' + programId);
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
  getParticipantsByPhase(institutionId: string): Observable<ParticipantsByPhaseResponse> {
    return this._httpClient.get<ParticipantsByPhaseResponse>(
      `${environment.api}${this.pathParticipant}/participants/by-phase/${institutionId}`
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
}
