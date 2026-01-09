import { Component, Input, OnChanges, OnInit, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProjetsService } from 'app/core/projects/project.service';
import { ImprintService } from 'app/core/imprint/imprint.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';
import { ErrorHandlingService } from 'app/core/error/error-handling.service';
import { animate, style, transition, trigger } from '@angular/animations';

@Component({
  selector: 'app-project-team-list',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
  templateUrl: './project-team-list.component.html',
  host: {
    class: 'block w-full',
  },
  styleUrls: ['./project-team-list.component.scss'],
  animations: [
    trigger('expandCollapse', [
      transition(':enter', [
        style({ height: '0', opacity: 0, overflow: 'hidden' }),
        animate('300ms ease-out', style({ height: '*', opacity: 1 })),
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ height: '0', opacity: 0, overflow: 'hidden' })),
      ]),
    ]),
  ],
})
export class ProjectTeamListComponent implements OnInit, OnChanges {
  private _projetsService = inject(ProjetsService);
  currentUserId: string | null = null;

  // Downlad state
  isDownloadingAll = false;

  expandedMembers = new Set<string>();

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

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['projectId'] && this.projectId) {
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

  /**
   * toggle member exam detail
   */
  toggleMemberDetails(memberId: string): void {
    if (this.expandedMembers.has(memberId)) {
      this.expandedMembers.delete(memberId);
    } else {
      this.expandedMembers.add(memberId);
    }
  }

  /**
   * Verify if extend
   */
  isExpanded(memberId: string): boolean {
    return this.expandedMembers.has(memberId);
  }
}
