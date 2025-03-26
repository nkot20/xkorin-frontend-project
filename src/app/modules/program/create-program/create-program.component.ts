import { Component } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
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
import { Program } from 'app/core/program/program.types';
import { ImprintService } from 'app/core/imprint/imprint.service';

interface ProgramPayload {
  name: string;
  amount: number;
  numberOfParticipants: number;
  aim: string;
  acronym: string;
  startDate: Date;
  endDate: Date;
  logoProgram: string;
  coordinatorName: string;
  description: string;
  imprintIds: string[];
}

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
    MatNativeDateModule,
    MatDialogModule
  ],
  templateUrl: './create-program.component.html',
  styleUrls: ['./create-program.component.css']
})
export class CreateProgramComponent {
  programForm: FormGroup;
  objectives = ['Financial', 'No financial'];
  imprints: any[] = [];
  selectedImprintIds: string[] = [];
  institutionId: string;
  selectedFile: File | null = null;//
  imagePreview: string | null = null;
  formData: Program; //

  constructor(
    public dialogRef: MatDialogRef<CreateProgramComponent>,
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly programService: ProgramService,
    private imprintService: ImprintService
  ) {
    this.programForm = this.fb.group({
      amount: ['', Validators.required],
      name: ['', Validators.required],
      acronym: ['', Validators.required],
      aim: ['', Validators.required],
      coordinatorName: ['', Validators.required],
      startDate: [null, Validators.required],
      endDate: [null, Validators.required],
      description: [''],
      logoProgram: [''],
      numberOfParticipants: [, [Validators.required, Validators.min(0)]],
      imprintIds: [[]]
    });
    this.institutionId = (localStorage.getItem('institutionId') ?? '').toString();
  }

  ngOnInit(): void {
    this.loadImprints();
  }

  onSubmit(): void {
    if (this.programForm.valid) {
      const formData: ProgramPayload = {
        ...this.programForm.value,
        startDate: this.programForm.get('startDate')?.value,
        endDate: this.programForm.get('endDate')?.value,
        logoProgram: this.imagePreview || 'https://example.com/default-logo.png',
        imprintIds: this.selectedImprintIds
      };

      this.programService.createProgram(formData, this.institutionId).subscribe({
        next: (response) => {
          console.log('Program created successfully:', response);
          console.log('Program created by :', formData);
          
        },
        error: (error) => {
          console.error('Error creating program:', formData);
        },
        complete: () => {
          this.router.navigate(['/dashboards/programs']);
        }
      });
    }
  }

  loadImprints(): void {
    this.imprintService.getImprints().subscribe({
      next: (response) => {
        this.imprints = response;
        console.log('Imprints:', response);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des imprints:', error);
      },
      complete: () => {
        console.log('Imprints fetch complete');
      }},
    );
  }
  
  toggleImprint(imprintId: string): void {
    console.log('Before update :', this.selectedImprintIds, typeof this.selectedImprintIds);
  
    if (!Array.isArray(this.selectedImprintIds)) {
      this.selectedImprintIds = [];
    }
  
    if (this.selectedImprintIds.includes(imprintId)) {
      this.selectedImprintIds = this.selectedImprintIds.filter(id => id !== imprintId);
    } else {
      this.selectedImprintIds = [...this.selectedImprintIds, imprintId];
    }
  
    console.log('After update :', this.selectedImprintIds, typeof this.selectedImprintIds);
  
    this.programForm.patchValue({ imprintIds: this.selectedImprintIds });
  }

  closeDialog(): void {
    this.dialogRef.close();
  }

  onCancel(): void {
    this.router.navigate(['/no-programs']);
  }

  selectImprint(imprintId: string): void {
    const index = this.selectedImprintIds.indexOf(imprintId);
    if (index === -1) {
      this.selectedImprintIds.push(imprintId);
    } else {
      this.selectedImprintIds.splice(index, 1);
    }
    this.programForm.patchValue({ imprintIds: this.selectedImprintIds });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        // Convert the file to a base64 string for preview and storage
        this.imagePreview = e.target?.result as string;
        this.programForm.patchValue({ logoProgram: this.imagePreview });
      };
      reader.readAsDataURL(file);
    }
  }
}
