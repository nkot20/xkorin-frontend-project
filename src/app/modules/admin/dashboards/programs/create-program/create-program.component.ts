import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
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
  template: `
    <div class="flex flex-col flex-auto min-w-0">
      <div class="p-6 bg-white rounded-lg shadow">
        <h2 class="text-2xl font-semibold mb-6">Create new program</h2>
        
        <form [formGroup]="programForm" (ngSubmit)="onSubmit()">
          <!-- Basic Information -->
          <div class="mb-8">
            <h3 class="text-lg font-medium mb-4">Basic Informations</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <mat-form-field class="w-full">
                <input matInput placeholder="Program code" formControlName="code">
              </mat-form-field>

              <mat-form-field class="w-full">
                <input matInput placeholder="Program Name" formControlName="name">
              </mat-form-field>
              
              <mat-form-field class="w-full">
                <input matInput placeholder="Acronym" formControlName="acronym">
              </mat-form-field>

              <mat-form-field class="w-full">
                <mat-select placeholder="Objectives" formControlName="objectives">
                  <mat-option value="financing">Financing</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
          </div>

          <!-- Program Details -->
          <div class="mb-8">
            <h3 class="text-lg font-medium mb-4">Program Details</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <mat-form-field class="w-full">
                <input matInput [matDatepicker]="startPicker" placeholder="Start Date" formControlName="startDate">
                <mat-datepicker-toggle matSuffix [for]="startPicker"></mat-datepicker-toggle>
                <mat-datepicker #startPicker></mat-datepicker>
              </mat-form-field>

              <mat-form-field class="w-full">
                <input matInput [matDatepicker]="endPicker" placeholder="End Date" formControlName="endDate">
                <mat-datepicker-toggle matSuffix [for]="endPicker"></mat-datepicker-toggle>
                <mat-datepicker #endPicker></mat-datepicker>
              </mat-form-field>

              <mat-form-field class="w-full col-span-2">
                <textarea matInput placeholder="Description" formControlName="description" rows="4"></textarea>
              </mat-form-field>

              <mat-form-field class="w-full">
                <input matInput type="number" placeholder="Number of participant" formControlName="numberOfParticipants">
              </mat-form-field>
            </div>
          </div>

          <!-- Additional Information -->
          <div class="mb-8">
            <h3 class="text-lg font-medium mb-4">Additional Informations</h3>
            <div class="mb-4">
              <label class="block mb-2">Select the imprint of the program</label>
              <mat-chip-list>
                <mat-chip color="primary" selected>Vulnerability imprint</mat-chip>
                <mat-chip>Modernization imprint</mat-chip>
              </mat-chip-list>
            </div>

            <div class="bg-gray-100 p-6 rounded-lg">
              <div class="text-center">
                <img src="assets/icons/upload.svg" class="mx-auto mb-2" alt="upload">
                <button type="button" mat-stroked-button (click)="openFileDialog()">
                  Open folder
                </button>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex justify-end gap-4">
            <button type="button" mat-stroked-button (click)="cancel()">Cancel</button>
            <button type="submit" mat-flat-button color="primary">Submit</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styleUrls: ['./create-program.component.css'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})


export class CreateProgramComponent {
  programForm: FormGroup;
  objectives = ['Objective 1', 'Objective 2', 'Objective 3'];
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
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      description: [''],
      numberOfParticipants: [0, [Validators.required, Validators.min(0)]],
      imprint: [''],
      logo: [null]
    });
  }

  onSubmit(): void {
    const institutionId = localStorage.getItem('institutionId') || '';
    if (this.programForm.valid) {
      console.log('this.programForm.value :', this.programForm.value)
      this.programService.createProgram(this.programForm.value, institutionId).subscribe({
        next: () => {
          // Show success message
          this.router.navigate(['/dashboards/programs']);
        },
        error: (error) => {
          // Show error message
          console.error('Error creating program:', error);
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/dashboards/programs']);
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
