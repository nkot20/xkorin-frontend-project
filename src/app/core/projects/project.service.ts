import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CreateProjectComponent } from 'app/modules/project/create-project/create-project.component';
import { Observable, BehaviorSubject } from 'rxjs';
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

    // Data versioning to track changes
    private dataVersion: string = '';
    private lastDataFetch: number = 0;

    constructor(private dialog: MatDialog, private http: HttpClient) {}

    // Getters for observables
    get projects$(): Observable<any[]> {
        return this._projects.asObservable();
    }

    get loading$(): Observable<boolean> {
        return this._loading.asObservable();
    }

    get error$(): Observable<string | null> {
        return this._error.asObservable();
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
     * Fetch usager projects
     */
    getUserProjects(usagerId: string): void {
        this._loading.next(true);
        this._error.next(null);

        this.http
            .get(`${this.apiUrl}program-project/usagers/${usagerId}/projects`)
            .subscribe({
                next: (projects: any) => {
                    this._projects.next(projects);
                    this._loading.next(false);

                    // Update data version and fetch time
                    this.lastDataFetch = Date.now();
                    this.dataVersion = this.generateVersionHash(projects);
                },
                error: (error) => {
                    this._loading.next(false);
                    console.error('Erreur:', error);
                },
            });
    }
    
    /**
     * Récupère la liste des projets d'un utilisateur
     * @param usagerId Identifiant de l'utilisateur
     * @returns Observable contenant la liste des projets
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
            console.error('Error generating version hash', e);
            return Date.now().toString(); // Fallback
        }
    }

    /**
     * Fetch programs associated with a project
     */
    getProjectPrograms(usagerId: string, projectId: string): Observable<any> {
        return this.http.get(
            `${this.apiUrl}program-project/usagers/${usagerId}/programs?projectId=${projectId}`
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
    createProject(projectData: any, usagerId: string): Observable<any> {
        const url = `${this.apiUrl}project/${usagerId}`;
        return this.http.post(url, projectData);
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
            city: (formValue.location?.cities || []).filter(
                (item: string) => item.trim() !== ''
            ),
            department: (formValue.location?.departments || []).filter(
                (item: string) => item.trim() !== ''
            ),
            region: (formValue.location?.regions || []).filter(
                (item: string) => item.trim() !== ''
            ),
            country: (formValue.location?.countries || []).filter(
                (item: string) => item.trim() !== ''
            ),
            installationSites: (
                formValue.location?.installationSites || []
            ).filter((item: string) => item.trim() !== ''),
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
        const url = `${this.apiUrl}project/${projectId}`;
        return this.http.get(url);
    }
}
