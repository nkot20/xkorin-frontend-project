import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { Router } from '@angular/router';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ProgramService } from 'app/core/program/program.service';


@Component({
  selector: 'app-create-program',
  standalone: true,
  imports: [
    CommonModule,
    MatChipsModule,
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
  //styleUrls: ['./create-program.component.css']
})


export class CreateProgramComponent {
  programForm: FormGroup;
  objectives = ['Financial', 'No financial', 'Objective 3'];
  imprints = ['Vulnerability imprint',
              'Modernization imprint',
              'well-Being imprint',
              'Formation imprint',
              'Entrepreuriale imprint'
            ];
  institutionId: string;

  constructor(
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly programService: ProgramService
  ) {
    this.programForm = this.fb.group({
      code: ['', Validators.required],
      name: ['', Validators.required],
      acronym: ['', Validators.required],
      objectives: ['', Validators.required],
      coordinatorName: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      description: [''],
      numberOfParticipants: [, [Validators.required, Validators.min(0)]],
      imprint: [],
      logo: [null]
    });
    this.institutionId = (localStorage.getItem('institutionId') ?? '').toString();

  }

  onSubmit(): void { 
      const formData = {
        ...this.programForm.value,
        status: "Identification of the beneficiaries"
      };
  
      console.log('formData :', formData);
      console.log('institutionId :', this.institutionId);
      console.log('Type de institutionId :', typeof this.institutionId);
  
      this.programService.createProgram(formData, this.institutionId).subscribe({
        next: () => {
          this.router.navigate(['/dashboards/programs']);
        },
        error: (error) => {
          console.error('Error creating program:', error);
        }
      });
    
  }
  

  onCancel(): void {
    this.router.navigate(['/dashboards/programs']);
  }

  selectImprint(imprint: string): void {
    this.programForm.patchValue({ imprint });
  }
  

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    // Gérer le fichier sélectionné
  }

  openFileDialog(): void {
    console.log("Open file dialog clicked");
    // Implémentez ici l'ouverture d'un champ d'upload
  }
  
}