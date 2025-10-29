import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

export interface FirstActionGuideData {
  userRole: number[];
  userName: string;
}

@Component({
  selector: 'app-first-action-guide-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule],
  templateUrl: './first-action-guide-modal.component.html',
  styleUrls: ['./first-action-guide-modal.component.scss'],
})
export class FirstActionGuideModalComponent {
  public title: string;
  public description: string;
  public actionText: string;
  public actionRoute: string;
  public icon: string;

  constructor(
    public dialogRef: MatDialogRef<FirstActionGuideModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: FirstActionGuideData,
    private router: Router
  ) {
    this.configureContent();
  }

  private configureContent(): void {
    const isInstitution = this.data.userRole.includes(5); // Institution Admin
    const isPME = this.data.userRole.includes(3) || this.data.userRole.includes(4); // PME

    if (isInstitution) {
      this.title = `Great job, ${this.data.userName}!`;
      this.description =
        "Your profile is complete. Now let's create your first program to start managing beneficiaries, tracking funding, and measuring impact. You can also explore the menu to discover all available features.";
      this.actionText = 'Create my first program';
      this.actionRoute = '/programs';
      this.icon = 'folder_open';
    } else if (isPME) {
      this.title = `Great job, ${this.data.userName}!`;
      this.description =
        'Your profile is complete. Now create your first project to structure your initiatives and access funding opportunities. You can also explore the menu to discover all available features.';
      this.actionText = 'Create my first project';
      this.actionRoute = '/project/list';
      this.icon = 'assignment';
    } else {
      // Fallback (should not happen)
      this.title = `Welcome, ${this.data.userName}!`;
      this.description =
        "Your profile is complete. You're ready to get started! Explore the menu to discover all available features.";
      this.actionText = 'Get started';
      this.actionRoute = '/dashboard';
      this.icon = 'check_circle';
    }
  }

  public onActionClick(): void {
    this.dialogRef.close();
    // Remove firstLogin flag when user takes action to create first project/program
    localStorage.removeItem('firstLogin');
    this.router.navigate([this.actionRoute]);
  }

  public onClose(): void {
    this.dialogRef.close();
  }
}
