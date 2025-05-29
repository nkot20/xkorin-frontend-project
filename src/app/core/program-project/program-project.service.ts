import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'environments/environment';
import {
  ProgramProject,
  CreateProgramProjectDTO,
  UpdateProgramProjectDTO,
  UpdatePhaseStatusDTO,
  UpdateStepStatusDTO,
  AddAuditDTO,
  ProgramProjectFilter,
  ProgramProjectResponse,
  ActivitySectorsResponse
} from './program-project.types';

@Injectable({
  providedIn: 'root'
})
export class ProgramProjectService {
  private apiUrl = `${environment.api}/program-project`;

  constructor(private _httpClient: HttpClient) {}

  /**
   * Get all program projects with optional filters
   */
  getProgramProjects(filter?: ProgramProjectFilter): Observable<ProgramProjectResponse> {
    let params = new HttpParams();
    
    if (filter) {
      if (filter.programId) params = params.set('programId', filter.programId);
      if (filter.projectId) params = params.set('projectId', filter.projectId);
      if (filter.phaseStatus) params = params.set('phaseStatus', filter.phaseStatus);
      if (filter.stepStatus) params = params.set('stepStatus', filter.stepStatus);
    }

    return this._httpClient.get<ProgramProjectResponse>(this.apiUrl, { params });
  }

  /**
   * Get a specific program project by ID
   */
  getProgramProjectById(id: string): Observable<ProgramProjectResponse> {
    return this._httpClient.get<ProgramProjectResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Get program project by program and project IDs
   */
  getProgramProjectByIds(programId: string, projectId: string): Observable<ProgramProjectResponse> {
    const params = new HttpParams()
      .set('programId', programId)
      .set('projectId', projectId);
    
    return this._httpClient.get<ProgramProjectResponse>(`${this.apiUrl}/by-ids`, { params });
  }

  /**
   * Create a new program project
   */
  createProgramProject(data: CreateProgramProjectDTO): Observable<ProgramProjectResponse> {
    return this._httpClient.post<ProgramProjectResponse>(this.apiUrl, data);
  }

  /**
   * Update a program project
   */
  updateProgramProject(id: string, data: UpdateProgramProjectDTO): Observable<ProgramProjectResponse> {
    return this._httpClient.put<ProgramProjectResponse>(`${this.apiUrl}/${id}`, data);
  }

  /**
   * Delete a program project
   */
  deleteProgramProject(id: string): Observable<ProgramProjectResponse> {
    return this._httpClient.delete<ProgramProjectResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Update phase status
   */
  updatePhaseStatus(id: string, data: UpdatePhaseStatusDTO): Observable<ProgramProjectResponse> {
    return this._httpClient.patch<ProgramProjectResponse>(`${this.apiUrl}/${id}/phase-status`, data);
  }

  /**
   * Update step status
   */
  updateStepStatus(id: string, data: UpdateStepStatusDTO): Observable<ProgramProjectResponse> {
    return this._httpClient.patch<ProgramProjectResponse>(`${this.apiUrl}/${id}/step-status`, data);
  }

  /**
   * Add audit to program project
   */
  addAudit(id: string, data: AddAuditDTO): Observable<ProgramProjectResponse> {
    return this._httpClient.post<ProgramProjectResponse>(`${this.apiUrl}/${id}/audits`, data);
  }

  /**
   * Get program projects by program ID
   */
  getProgramProjectsByProgramId(programId: string): Observable<ProgramProjectResponse> {
    return this._httpClient.get<ProgramProjectResponse>(`${this.apiUrl}/program/${programId}`);
  }

  /**
   * Get program projects by project ID
   */
  getProgramProjectsByProjectId(projectId: string): Observable<ProgramProjectResponse> {
    return this._httpClient.get<ProgramProjectResponse>(`${this.apiUrl}/project/${projectId}`);
  }

  /**
   * Get program projects with specific phase status
   */
  getProgramProjectsByPhaseStatus(phaseStatus: string): Observable<ProgramProjectResponse> {
    const params = new HttpParams().set('phaseStatus', phaseStatus);
    return this._httpClient.get<ProgramProjectResponse>(`${this.apiUrl}/phase-status`, { params });
  }

  /**
   * Get program projects with specific step status
   */
  getProgramProjectsByStepStatus(stepStatus: string): Observable<ProgramProjectResponse> {
    const params = new HttpParams().set('stepStatus', stepStatus);
    return this._httpClient.get<ProgramProjectResponse>(`${this.apiUrl}/step-status`, { params });
  }

  /**
   * Update initial index
   */
  updateInitialIndex(id: string, examId: string, score: number): Observable<ProgramProjectResponse> {
    const data = { initialIndex: { examId, score } };
    return this._httpClient.patch<ProgramProjectResponse>(`${this.apiUrl}/${id}/initial-index`, data);
  }

  /**
   * Update audited index
   */
  updateAuditedIndex(id: string, examId: string, score: number): Observable<ProgramProjectResponse> {
    const data = { auditedIndex: { examId, score } };
    return this._httpClient.patch<ProgramProjectResponse>(`${this.apiUrl}/${id}/audited-index`, data);
  }

  /**
   * Update last index
   */
  updateLastIndex(id: string, examId: string, score: number): Observable<ProgramProjectResponse> {
    const data = { lastIndex: { examId, score } };
    return this._httpClient.patch<ProgramProjectResponse>(`${this.apiUrl}/${id}/last-index`, data);
  }

  /**
   * Get audits for a program project
   */
  getAudits(id: string): Observable<ProgramProjectResponse> {
    return this._httpClient.get<ProgramProjectResponse>(`${this.apiUrl}/${id}/audits`);
  }

  /**
   * Get phases status for a program project
   */
  getPhasesStatus(id: string): Observable<ProgramProjectResponse> {
    return this._httpClient.get<ProgramProjectResponse>(`${this.apiUrl}/${id}/phases-status`);
  }

  /**
   * Get activity sectors by program ID
   */
  getActivitySectorsByProgramId(programId: string): Observable<ActivitySectorsResponse> {
    return this._httpClient.get<ActivitySectorsResponse>(`${this.apiUrl}/program/${programId}/activity-sectors`);
  }
} 