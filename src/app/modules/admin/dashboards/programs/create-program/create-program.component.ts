import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { Router } from '@angular/router';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

@Component({
  selector: 'app-create-program',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './create-program.component.html',
  styleUrls: ['./create-program.component.css']
})
export class CreateProgramComponent {
  programForm: FormGroup;
  objectives = ['Objective 1', 'Objective 2', 'Objective 3']; // À adapter selon vos besoins
  imprints = ['Vulnerability imprint', 'Modernization imprint'];

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {
    this.programForm = this.fb.group({
      programCode: ['', Validators.required],
      programName: ['', Validators.required],
      acronym: ['', Validators.required],
      objective: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      description: [''],
      participants: ['', [Validators.required, Validators.min(1)]],
      imprint: [''],
      logo: [null]
    });
  }

  onSubmit(): void {
    if (this.programForm.valid) {
      console.log(this.programForm.value);
      // Ajoutez ici la logique pour sauvegarder le programme
      this.router.navigate(['/programs']);
    }
  }

  onCancel(): void {
    this.router.navigate(['/programs']);
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    // Gérer le fichier sélectionné
  }
}
