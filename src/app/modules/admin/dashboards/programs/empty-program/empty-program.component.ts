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
  templateUrl: './empty-program.component.html',
  styleUrls: ['./empty-program.component.css']
})
export class EmptyProgramComponent {
  constructor(private readonly router: Router) {}

  createProgram(): void {
    this.router.navigate(['/dashboards/programs/create']);
  }
}