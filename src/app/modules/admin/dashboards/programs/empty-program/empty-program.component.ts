import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-empty-program',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="flex flex-col flex-auto items-center justify-center min-h-[400px] bg-gray-100">
      <div class="text-center p-8">
        <img
          class="w-64 mb-8 mx-auto"
          src="/src/assets/images/pages/programs/noProgram.png"
          alt="No programs">
          
        <h2 class="text-2xl font-semibold mb-2">No programs yet</h2>
        <p class="text-gray-600 mb-8">
          Start create your own programs to manage your projects and track their progress
        </p>
        
        <button
          mat-flat-button
          color="primary"
          (click)="createProgram()">
          <mat-icon>add</mat-icon>
          <span class="ml-2">Create program</span>
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./empty-program.component.css']
})
export class EmptyProgramComponent {
  constructor(private readonly router: Router) {}

  createProgram(): void {
    this.router.navigate(['/dashboards/programs/create']);
  }
}