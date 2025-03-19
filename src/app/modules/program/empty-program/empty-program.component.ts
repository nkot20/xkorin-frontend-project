import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CreateProgramComponent } from '../create-program/create-program.component';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-program',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,CommonModule, RouterModule
  ],
  templateUrl: './empty-program.component.html',
  styleUrls: ['./empty-program.component.css']
})
export class EmptyProgramComponent {
  constructor(
    private dialog: MatDialog,
    private readonly router: Router
  ) {}

  openCreateProgramDialog(): void {
    this.dialog.open(CreateProgramComponent, {
      width: '500px',
    });
  }

  createProgram(): void {
    this.router.navigate(['/create-programs']);
  }
}
