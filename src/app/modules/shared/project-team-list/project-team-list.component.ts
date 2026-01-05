import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ProjetsService } from 'app/core/projects/project.service';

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
  /**
   * The project ID to fetch team members for
   */
  @Input() projectId!: string;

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
}
