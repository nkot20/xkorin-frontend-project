import { Component, OnInit } from '@angular/core';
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
import { MatStepperModule } from '@angular/material/stepper';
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
    MatStepperModule
  ],
  templateUrl: './create-program.component.html',
  styleUrls: ['./create-program.component.css']
})
export class CreateProgramComponent implements OnInit {
  programForm: FormGroup;
  objectives = ['Financial', 'No financial'];
  imprints: any[] = [];
  selectedImprintIds: string[] = [];
  institutionId: string;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  formData: Program;
  
  // Properties of stepper
  currentStep = 1;
  totalSteps = 5;
  
  // Labels of steps
  stepLabels = [
    'General Information',
    'Eligibility Criteria',
    'Evaluation Criteria',
    'Program process',
    'Summary'
  ];

  constructor(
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
      projectManagerName: ['', Validators.required],
      projectBeneficiaries: ['', Validators.required],
      executionLocation: [''],
      startDate: [null, Validators.required],
      endDate: [null, Validators.required],
      description: [''],
      logoProgram: [''],
      numberOfParticipants: [, [Validators.required, Validators.min(0)]],
      coordinatorSignature: [''],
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
          
        },
        error: (error) => {
          
        },
        complete: () => {
          this.router.navigate(['/programs']);
        }
      });
    }
  }

  loadImprints(): void {
    this.imprintService.getImprints().subscribe({
      next: (response) => {
        this.imprints = response;
      },
      error: (error) => {
        
      }
    });
  }
  
  toggleImprint(imprintId: string): void {
    if (!Array.isArray(this.selectedImprintIds)) {
      this.selectedImprintIds = [];
    }
  
    if (this.selectedImprintIds.includes(imprintId)) {
      this.selectedImprintIds = this.selectedImprintIds.filter(id => id !== imprintId);
    } else {
      this.selectedImprintIds = [...this.selectedImprintIds, imprintId];
    }
  
    this.programForm.patchValue({ imprintIds: this.selectedImprintIds });
  }

  onCancel(): void {
    this.router.navigate(['/programs']);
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
        this.imagePreview = e.target?.result as string;
        this.programForm.patchValue({ logoProgram: this.imagePreview });
      };
      reader.readAsDataURL(file);
    }
  }
  
  // Methods of the navigation of stepper
  nextStep(): void {
    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
    }
  }
  
  prevStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }
  
  goToStep(step: number): void {
    if (step >= 1 && step <= this.totalSteps) {
      this.currentStep = step;
    }
  }

  previewProgram(): void {
    // Generate a PDF version to get all the modal windows
    
    // TODO: Implement logic of the previsualization
    
  }
}
