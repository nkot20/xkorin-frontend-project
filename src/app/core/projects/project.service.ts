import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CreateProjectComponent } from 'app/modules/project/create-project/create-project.component';
import { Observable, BehaviorSubject, catchError, tap, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'environments/environment';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Injectable({
  providedIn: 'root',
})
export class ProjetsService {
  private apiUrl = environment.api;
  private readonly _projects = new BehaviorSubject<any[]>([]);
  private readonly _loading = new BehaviorSubject<boolean>(false);
  private readonly _error = new BehaviorSubject<string | null>(null);

  // tab project detail state
  // project
  private readonly _projectDetails = new BehaviorSubject<any>(null);
  private readonly _projectPrograms = new BehaviorSubject<any[]>([]);
  private readonly _projectLoading = new BehaviorSubject<boolean>(false);
  // program
  private readonly _programsLoading = new BehaviorSubject<boolean>(false);
  private readonly _projectError = new BehaviorSubject<string | null>(null);
  private readonly _programsError = new BehaviorSubject<string | null>(null);
  // assessment
  private readonly _projectAssessment = new BehaviorSubject<any>(null);
  private readonly _assessmentLoading = new BehaviorSubject<boolean>(false);
  private readonly _assessmentError = new BehaviorSubject<string | null>(null);
  // team members state
  private readonly _projectTeam = new BehaviorSubject<any[]>([]);
  private readonly _teamLoading = new BehaviorSubject<boolean>(false);
  private readonly _teamError = new BehaviorSubject<string | null>(null);

  // Data versioning to track changes
  private dataVersion: string = '';
  private lastDataFetch: number = 0;

  constructor(private dialog: MatDialog, private http: HttpClient) {}
  // tab getters
  get projectDetails$(): Observable<any> {
    return this._projectDetails.asObservable();
  }

  get projectPrograms$(): Observable<any[]> {
    return this._projectPrograms.asObservable();
  }

  get projectLoading$(): Observable<boolean> {
    return this._projectLoading.asObservable();
  }

  get programsLoading$(): Observable<boolean> {
    return this._programsLoading.asObservable();
  }

  get projectError$(): Observable<string | null> {
    return this._projectError.asObservable();
  }

  get programsError$(): Observable<string | null> {
    return this._programsError.asObservable();
  }

  // getter for project assessment
  get projectAssessment$(): Observable<any> {
    return this._projectAssessment.asObservable();
  }

  get assessmentLoading$(): Observable<boolean> {
    return this._assessmentLoading.asObservable();
  }

  get assessmentError$(): Observable<string | null> {
    return this._assessmentError.asObservable();
  }

  // Getters for projects list observables
  get projects$(): Observable<any[]> {
    return this._projects.asObservable();
  }

  get loading$(): Observable<boolean> {
    return this._loading.asObservable();
  }

  get error$(): Observable<string | null> {
    return this._error.asObservable();
  }

  // getters for project team
  get projectTeam$(): Observable<any[]> {
    return this._projectTeam.asObservable();
  }

  get teamLoading$(): Observable<boolean> {
    return this._teamLoading.asObservable();
  }

  get teamError$(): Observable<string | null> {
    return this._teamError.asObservable();
  }

  /**
   * Get the current data version
   * @returns Current data version string
   */
  getCurrentDataVersion(): string {
    return this.dataVersion;
  }

  /**
   * Check if data has changed since last fetch
   * @param clientVersion The version the client currently has
   * @returns Boolean indicating if server data has changed
   */
  hasDataChanged(clientVersion: string): boolean {
    // If client has no version or versions don't match, data has changed
    if (!clientVersion || clientVersion !== this.dataVersion) {
      return true;
    }

    // Data is considered stale after 30 minutes
    const currentTime = Date.now();
    if (currentTime - this.lastDataFetch > 30 * 60 * 1000) {
      return true;
    }

    return false;
  }

  /**
   * Fetch user projects
   */
  getUserProjects(userOrganisationId: string): void {
    this._loading.next(true);
    this._error.next(null);

    this.http
      .get(`${this.apiUrl}program-project/userOrganisation/${userOrganisationId}/projects`)
      .subscribe({
        next: (projects: any) => {
          this._projects.next(projects);
          this._loading.next(false);
          this._error.next(null);

          // Update data version and fetch time
          this.lastDataFetch = Date.now();
          this.dataVersion = this.generateVersionHash(projects);
        },
        error: (error) => {
          this._loading.next(false);
          this._projects.next([]);
          this._error.next('Failed to load projects');
        },
      });
  }

  /**
   * Fetch user projects
   */
  // getUserProjects(userOrganisationId: string): void {
  //   this._loading.next(true);
  //   this._error.next(null);

  //   this.http.get(`${this.apiUrl}project/userOrganisation/${userOrganisationId}`).subscribe({
  //     next: (projects: any) => {
  //       this._projects.next(projects);
  //       this._loading.next(false);

  //       // Update data version and fetch time
  //       this.lastDataFetch = Date.now();
  //       this.dataVersion = this.generateVersionHash(projects);
  //     },
  //     error: (error) => {
  //       this._loading.next(false);
  //     },
  //   });
  // }

  /**
   * Retrieves the list of user projects
   * @param usagerId User ID
   * @returns Observable containing the list of projects
   */
  getUserProjectsList(usagerId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}project/usager/${usagerId}`);
  }

  /**
   * Generate a simple hash version based on data content
   * @param data The data to hash
   * @returns A string hash representing the data state
   */
  private generateVersionHash(data: any): string {
    // Simple implementation - in production, use a more robust hashing
    try {
      // Create a string that includes the length and a sample of the data
      const dataString = JSON.stringify(data);
      const dataLength = dataString.length.toString();
      const dataSample = dataString.substring(0, 100); // Take first 100 chars as sample

      return `${dataLength}-${Date.now()}`;
    } catch (e) {
      return Date.now().toString(); // Fallback
    }
  }

  /**
   * Fetch programs associated with a project
   */
  getProjectPrograms(usagerId: string, projectId: string): Observable<any> {
    this._programsLoading.next(true);
    this._programsError.next(null);

    return this.http
      .get(
        `${this.apiUrl}program-project/userOrganisation/${usagerId}/programs?projectId=${projectId}`
      )
      .pipe(
        tap((programs: any[]) => {
          this._projectPrograms.next(programs);
          this._programsLoading.next(false);
        }),
        catchError((error) => {
          this._programsLoading.next(false);
          this._programsError.next('Failed to load project programs');
          return throwError(() => error);
        })
      );
  }

  /**
   * Opens the project creation modal
   * @returns Observable containing the data of the created project or undefined if canceled
   */
  openProjetCreationModal(): Observable<any> {
    const dialogRef = this.dialog.open(CreateProjectComponent, {
      width: '100%',
      maxWidth: '800px',
      disableClose: true,
      panelClass: 'projet-creation-dialog',
    });

    return dialogRef.afterClosed();
  }

  /**
   * Create a new project
   * @param projectData The project data to be submitted
   * @param usagerId The user ID for the project creation
   * @returns Observable with the created project response
   */
  createProject(projectData: any, userOrganisationId: string): Observable<any> {
    const url = `${this.apiUrl}project/${userOrganisationId}`;
    return this.http.post(url, projectData);
  }

  /**
   * Update an existing project
   * @param projectId Project identifier
   * @param userOrganisationId User organisation identifier
   * @param projectData Payload to update
   */
  updateProject(projectId: string, userOrganisationId: string, projectData: any): Observable<any> {
    const url = `${this.apiUrl}project/${projectId}/userOrganisation/${userOrganisationId}`;
    return this.http.put(url, projectData);
  }

  /**
   * Delete a project
   * @param projectId Project identifier
   */
  deleteProject(projectId: string): Observable<any> {
    const url = `${this.apiUrl}project/${projectId}`;
    return this.http.delete(url);
  }

  // utils for CREATEPROJECT----------------------------------
  // Create a standard project form
  createProjectFormGroup(fb: FormBuilder): FormGroup {
    return fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      activitySector: ['', Validators.required],
      location: fb.group({
        cities: fb.array([fb.control('')]),
        departments: fb.array([fb.control('')]),
        regions: fb.array([fb.control('')]),
        countries: fb.array([fb.control('')]),
        installationSites: fb.array([fb.control('')]),
      }),
      marketAvailability: fb.group({
        local: [false],
        departmental: [false],
        regional: [false],
        national: [false],
        international: [false],
      }),
      hasBusinessPlan: [false],
      financingNeeds: [null],
    });
  }

  // Prepare project data for submission
  prepareProjectData(formValue: any): any {
    // Transform location data
    const transformedLocation = {
      city: (formValue.location?.cities || []).filter((item: string) => item.trim() !== ''),
      department: (formValue.location?.departments || []).filter(
        (item: string) => item.trim() !== ''
      ),
      region: (formValue.location?.regions || []).filter((item: string) => item.trim() !== ''),
      country: (formValue.location?.countries || []).filter((item: string) => item.trim() !== ''),
      installationSites: (formValue.location?.installationSites || []).filter(
        (item: string) => item.trim() !== ''
      ),
    };

    // Prepare full project data
    return {
      title: formValue.title,
      description: formValue.description,
      activitySector: formValue.activitySector,
      location: transformedLocation,
      marketAvailability: formValue.marketAvailability,
      hasBusinessPlan: formValue.hasBusinessPlan,
      financingNeeds: formValue.financingNeeds,
    };
  }

  // Validate a project form
  validateProjectForm(formGroup: FormGroup): boolean {
    if (formGroup.invalid) {
      // Mark all fields as affected to display errors
      Object.keys(formGroup.controls).forEach((key) => {
        const control = formGroup.get(key);
        if (control instanceof FormGroup) {
          this.validateProjectForm(control);
        } else {
          control?.markAsTouched();
        }
      });
      return false;
    }
    return true;
  }

  /**
   * Retrieves a project by its ID
   * @param projectId The ID of the project to retrieve
   * @returns An Observable containing the project data
   */
  getProjectById(projectId: string): Observable<any> {
    this._projectLoading.next(true);
    this._projectError.next(null);

    const url = `${this.apiUrl}project/${projectId}`;
    return this.http.get(url).pipe(
      tap((project) => {
        this._projectDetails.next(project);
        this._projectLoading.next(false);
      }),
      catchError((error) => {
        this._projectLoading.next(false);
        this._projectError.next('Failed to load project details');

        return throwError(() => error);
      })
    );
  }

  /**
   * Retrieves the assessment data for a project
   * @param projectId The ID of the project to retrieve assessment for
   * @returns An Observable containing the assessment data
   */
  getProjectAssessment(projectId: string): Observable<any> {
    this._assessmentLoading.next(true);
    this._assessmentError.next(null);

    const url = `${this.apiUrl}project/${projectId}/details/assessment`;
    return this.http.get(url).pipe(
      tap((assessment) => {
        this._projectAssessment.next(assessment);
        this._assessmentLoading.next(false);
      }),
      catchError((error) => {
        this._assessmentLoading.next(false);
        this._assessmentError.next('Failed to load project assessment');

        return throwError(() => error);
      })
    );
  }

  /**
   * Retrieves the list of team members for a project
   * @param projectId The ID of the project
   */
  getProjectTeam(projectId: string): Observable<any> {
    this._teamLoading.next(true);
    this._teamError.next(null);

    const url = `${this.apiUrl}project/${projectId}/team`;

    return this.http.get<any>(url).pipe(
      tap((response) => {
        if (response.success && response.data) {
          // We push the members array from the response data
          this._projectTeam.next(response.data.members || []);
        }
        this._teamLoading.next(false);
      }),
      catchError((error) => {
        this._teamLoading.next(false);
        this._teamError.next('Failed to load team members');
        return throwError(() => error);
      })
    );
  }

  // clear project details
  clearProjectDetails(): void {
    this._projectDetails.next(null);
    this._projectPrograms.next([]);
    this._projectAssessment.next(null);
    this._projectTeam.next([]);

    this._projectError.next(null);
    this._programsError.next(null);
    this._assessmentError.next(null);
    this._teamError.next(null);
  }
}
