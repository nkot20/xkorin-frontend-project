import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { 
  ResourceInstitution, 
  CreateResourceInstitution, 
  UpdateResourceInstitution,
  ResourceInstitutionResponse,
  ResourceInstitutionListResponse,
  ResourceFilters,
  ResourceStatistics,
  BulkResourceOperation,
  ResourceOperationResult
} from './resource-institution.types';

@Injectable({
  providedIn: 'root'
})
export class ResourceInstitutionService {
  private pathResource = 'resources'; // Adjust the base URL as needed
  private _resources: BehaviorSubject<ResourceInstitution[]> = new BehaviorSubject<ResourceInstitution[]>([]);
  private _resource: BehaviorSubject<ResourceInstitution | null> = new BehaviorSubject<ResourceInstitution | null>(null);

  constructor(private _httpClient: HttpClient) {}

  // -----------------------------------------------------------------------------------------------------
  // @ Accessors
  // -----------------------------------------------------------------------------------------------------

  /**
   * Getter for resources
   */
  get resources$(): Observable<ResourceInstitution[]> {
    return this._resources.asObservable();
  }

  /**
   * Getter for resource
   */
  get resource$(): Observable<ResourceInstitution | null> {
    return this._resource.asObservable();
  }

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * Get all resources with optional filters
   */
  getResources(filters?: ResourceFilters): Observable<ResourceInstitutionListResponse> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key as keyof ResourceFilters];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }

    return this._httpClient.get<ResourceInstitutionListResponse>(this.pathResource, { params })
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            this._resources.next(response.data);
          }
        })
      );
  }

  /**
   * Get resources by program project ID
   */
  getResourcesByProgramProject(programProjectId: string): Observable<ResourceInstitutionListResponse> {
    return this._httpClient.get<ResourceInstitutionListResponse>(`${this.pathResource}/program-project/${programProjectId}`)
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            this._resources.next(response.data);
          }
        })
      );
  }

  /**
   * Get resource by ID
   */
  getResourceById(id: string): Observable<ResourceInstitutionResponse> {
    return this._httpClient.get<ResourceInstitutionResponse>(`${this.pathResource}/${id}`)
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            this._resource.next(response.data);
          }
        })
      );
  }

  /**
   * Create a new resource
   */
  createResource(resource: CreateResourceInstitution): Observable<ResourceInstitutionResponse> {
    return this._httpClient.post<ResourceInstitutionResponse>(this.pathResource, resource)
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            // Update the resources list
            const currentResources = this._resources.value;
            this._resources.next([...currentResources, response.data]);
          }
        })
      );
  }

  /**
   * Update an existing resource
   */
  updateResource(id: string, resource: UpdateResourceInstitution): Observable<ResourceInstitutionResponse> {
    return this._httpClient.put<ResourceInstitutionResponse>(`${this.pathResource}/${id}`, resource)
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            // Update the resource in the list
            const currentResources = this._resources.value;
            const index = currentResources.findIndex(r => r._id === id);
            if (index !== -1) {
              currentResources[index] = response.data;
              this._resources.next([...currentResources]);
            }
            // Update the current resource
            this._resource.next(response.data);
          }
        })
      );
  }

  /**
   * Delete a resource
   */
  deleteResource(id: string): Observable<ResourceInstitutionResponse> {
    return this._httpClient.delete<ResourceInstitutionResponse>(`${this.pathResource}/${id}`)
      .pipe(
        tap((response) => {
          if (response.success) {
            // Remove the resource from the list
            const currentResources = this._resources.value;
            const filteredResources = currentResources.filter(r => r._id !== id);
            this._resources.next(filteredResources);
            
            // Clear current resource if it was the deleted one
            const currentResource = this._resource.value;
            if (currentResource && currentResource._id === id) {
              this._resource.next(null);
            }
          }
        })
      );
  }

  /**
   * Get resource statistics
   */
  getResourceStatistics(programProjectId?: string): Observable<ResourceStatistics> {
    let params = new HttpParams();
    if (programProjectId) {
      params = params.set('programProjectId', programProjectId);
    }

    return this._httpClient.get<ResourceStatistics>(`${this.pathResource}/statistics`, { params });
  }

  /**
   * Get resources ratios evolution
   */
  getResourceRatiosEvolution(programId: string): Observable<any> {
    return this._httpClient.get<any>(`${environment.api}${this.pathResource}/program/${programId}/ratios/evolution`)
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            this._resources.next(response.data);
          }
        })
      );
  }

  /**
   * Get program resource ratios 
   */
  getProgramResourceRatios(programId: string): Observable<any> {
    return this._httpClient.get<any>(`${environment.api}${this.pathResource}/program/${programId}/ratios`)
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            this._resources.next(response.data);
          }
        })
      );
  }

  /**
   * Bulk operations on resources
   */
  bulkOperation(operation: BulkResourceOperation): Observable<ResourceOperationResult[]> {
    return this._httpClient.post<ResourceOperationResult[]>(`${this.pathResource}/bulk`, operation);
  }

  /**
   * Search resources
   */
  searchResources(query: string, filters?: ResourceFilters): Observable<ResourceInstitutionListResponse> {
    let params = new HttpParams().set('search', query);
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key as keyof ResourceFilters];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }

    return this._httpClient.get<ResourceInstitutionListResponse>(`${this.pathResource}/search`, { params })
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            this._resources.next(response.data);
          }
        })
      );
  }

  /**
   * Export resources to CSV/Excel
   */
  exportResources(format: 'csv' | 'excel', filters?: ResourceFilters): Observable<Blob> {
    let params = new HttpParams().set('format', format);
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        const value = filters[key as keyof ResourceFilters];
        if (value !== undefined && value !== null && value !== '') {
          params = params.set(key, value.toString());
        }
      });
    }

    return this._httpClient.get(`${this.pathResource}/export`, { 
      params, 
      responseType: 'blob' 
    });
  }

  /**
   * Validate resource data
   */
  validateResource(resource: CreateResourceInstitution | UpdateResourceInstitution): Observable<ResourceOperationResult> {
    return this._httpClient.post<ResourceOperationResult>(`${this.pathResource}/validate`, resource);
  }

  /**
   * Clear current resource
   */
  clearCurrentResource(): void {
    this._resource.next(null);
  }

  /**
   * Clear resources list
   */
  clearResources(): void {
    this._resources.next([]);
  }
}
