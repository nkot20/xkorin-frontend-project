import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProjetsService } from 'app/core/projects/project.service';
import { ProjectTeamListComponent } from 'app/modules/shared/project-team-list/project-team-list.component';

@Component({
  selector: 'app-participant-detail-drawer',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    ProjectTeamListComponent,
  ],
  templateUrl: './participant-detail-drawer.component.html',
  styleUrls: ['./participant-detail-drawer.component.scss'],
})
export class ParticipantDetailDrawerComponent {
  private _projetsService = inject(ProjetsService);

  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();

  private _participant: any = null;

  /**
   * We use a setter for the participant input.
   * This triggers the API call immediately when a participant is selected from the list.
   */
  @Input() set participant(value: any) {
    this._participant = value;

    // Extract project ID from the participant object structure provided
    const projectId = value?.project?._id;

    if (projectId) {
      // Trigger the service call
      this._projetsService.getProjectAssessment(projectId).subscribe();
      this._projetsService.getProjectTeam(projectId).subscribe();
    }
  }

  get participant() {
    return this._participant;
  }

  // Connect the local variables used in HTML to the service observables
  assessment$ = this._projetsService.projectAssessment$;
  loadingAssessment$ = this._projetsService.assessmentLoading$;
  errorAssessment$ = this._projetsService.assessmentError$;

  projectTeam$ = this._projetsService.projectTeam$;
  teamLoading$ = this._projetsService.teamLoading$;
  teamError$ = this._projetsService.teamError$;

  activeSection: 'project' | 'evaluation' | 'team' = 'project';

  closeDrawer() {
    this.close.emit();
  }

  switchSection(section: 'project' | 'evaluation' | 'team') {
    this.activeSection = section;
  }
}
