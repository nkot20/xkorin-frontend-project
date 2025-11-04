import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';

export interface ProfileCompletionRequiredData {
  userRole: number[];
  actionType: 'create_project' | 'apply_program' | 'create_program';
}

@Component({
  selector: 'app-profile-completion-required-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, MatButtonModule],
  templateUrl: './profile-completion-required-modal.component.html',
  styleUrls: ['./profile-completion-required-modal.component.scss'],
})
export class ProfileCompletionRequiredModalComponent {
  public title: string;
  public description: string;
  public actionText: string;
  public icon: string;

  constructor(
    public dialogRef: MatDialogRef<ProfileCompletionRequiredModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ProfileCompletionRequiredData,
    private router: Router
  ) {
    this.configureContent();
  }

  private configureContent(): void {
    const isInstitution = this.data.userRole.includes(5); // Institution Admin
    const isPME = this.data.userRole.includes(3) || this.data.userRole.includes(4); // PME

    if (this.data.actionType === 'create_project') {
      this.title = 'Complete your profile first';
      this.description = isPME
        ? 'You need to complete your profile and customize your company information before creating projects. This helps us better understand your business and provide relevant opportunities.'
        : 'You need to complete your profile before creating projects.';
      this.actionText = 'Complete my profile';
      this.icon = 'assignment';
    } else if (this.data.actionType === 'create_program') {
      this.title = 'Customize your institution name';
      this.description = isInstitution
        ? "To create programs, you need to customize your institution's legal name to be different from your personal name. Please go to your profile settings and update your institution information with a proper organization name."
        : 'You need to complete your profile before creating programs.';
      this.actionText = 'Complete my profile';
      this.icon = 'school';
    } else if (this.data.actionType === 'apply_program') {
      this.title = 'Complete your profile first';
      this.description = isPME
        ? 'You need to complete your profile and customize your company information before applying to programs. This ensures your application is complete and professional.'
        : 'You need to complete your profile before applying to programs.';
      this.actionText = 'Complete my profile';
      this.icon = 'school';
    } else {
      // Fallback
      this.title = 'Complete your profile first';
      this.description = 'You need to complete your profile before using this feature.';
      this.actionText = 'Complete my profile';
      this.icon = 'person';
    }
  }

  public onCompleteProfile(): void {
    this.dialogRef.close();
    this.router.navigate(['/settings']);
  }

  public onClose(): void {
    this.dialogRef.close();
  }
}
