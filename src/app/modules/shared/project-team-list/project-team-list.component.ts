import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProjetsService } from 'app/core/projects/project.service';
import { ImprintService } from 'app/core/imprint/imprint.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';

@Component({
  selector: 'app-project-team-list',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './project-team-list.component.html',
  host: {
    class: 'block w-full',
  },
  styleUrls: ['./project-team-list.component.scss'],
})
export class ProjectTeamListComponent implements OnInit {
  private _projetsService = inject(ProjetsService);
  currentUserId: string | null = null;

  // Downlad state
  isDownloadingAll = false;

  constructor(
    private _imprintService: ImprintService,
    private _snackBar: MatSnackBar,
    private _errorHandlingService: ErrorHandlingService
  ) {}
  /**
   * The project ID to fetch team members for
   */
  @Input() projectId!: string;
  @Input() programId!: string;

  /**
   * UI Mode: 'drawer' for compact view (sidebar) or 'page' for full grid view (details page)
   */
  @Input() layout: 'drawer' | 'page' = 'page';

  // Connect to service observables
  team$ = this._projetsService.projectTeam$;
  loading$ = this._projetsService.teamLoading$;
  error$ = this._projetsService.teamError$;

  ngOnInit(): void {
    this.currentUserId = localStorage.getItem('userId');
    if (this.projectId) {
      this.fetchTeam();
    }
  }

  /**
   * Initial fetch of the team members
   */
  fetchTeam(): void {
    this._projetsService.getProjectTeam(this.projectId).subscribe();
  }

  /**
   * Télécharger tous les certificats des membres du projet
   */
  downloadAllCertificates(): void {
    if (!this.projectId || !this.programId || this.isDownloadingAll) return;

    this.isDownloadingAll = true;

    this._imprintService
      .downloadTeamCertificates(this.programId, this.projectId)
      .pipe(finalize(() => (this.isDownloadingAll = false)))
      .subscribe({
        next: (blob) => {
          this._imprintService.saveFile(blob, `Team_Certificates_${this.projectId}.zip`);
          this._snackBar.open('All certificates downloaded!', 'Close', { duration: 3000 });
        },
        error: async (error) => {
          const processedError = await this._errorHandlingService.asyncProcessBlobError(error);
          this._snackBar.open(processedError.message, 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar'],
          });
        },
      });
  }
}
