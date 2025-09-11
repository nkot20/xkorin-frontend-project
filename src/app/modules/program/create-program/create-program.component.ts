import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  FormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { Router } from '@angular/router';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatStepperModule } from '@angular/material/stepper';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { debounceTime, distinctUntilChanged, switchMap, of, takeUntil, Subject } from 'rxjs';
import { ProgramService } from 'app/core/program/program.service';
import { Program } from 'app/core/program/program.types';
import { ImprintService } from 'app/core/imprint/imprint.service';
import { StandardFieldService } from 'app/core/standardField/standardField.service';
import { StandardField } from 'app/core/standardField/standardField.types';
import { OptionService } from 'app/core/option/option.service';
import { PhaseService } from 'app/core/phase/phase.service';
import { Option } from 'app/core/option/option.types';
import { Phase } from 'app/core/phase/phase.types';
import { ProgramCreationService } from 'app/core/create-program/create-program.service';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';

// Use any type for phases to handle additional properties like validation errors

@Component({
  selector: 'app-create-program',
  standalone: true,
  imports: [
    CommonModule,
    MatChipsModule,
    ReactiveFormsModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatStepperModule,
    MatProgressSpinnerModule,
    TranslocoModule,
    HttpClientModule,
    MatExpansionModule,
    MatIconModule,
  ],
  templateUrl: './create-program.component.html',
  styleUrls: ['./create-program.component.scss'],
})
export class CreateProgramComponent implements OnInit, OnDestroy {
  public step1Form: FormGroup;
  // Les FormGroups pour les autres étapes seront ajoutés ici
  // public step2Form: FormGroup;
  // Stepper configuration for dynamic and maintainable steps
  public steps = [
    { label: 'General Information', color: 'bg-xkorin-blue' },
    { label: 'Stakeholder', color: 'bg-indigo-600' },
    { label: 'Eligibility criteria', color: 'bg-indigo-600' },
    { label: 'Evaluation criteria', color: 'bg-indigo-600' },
    { label: 'Planning', color: 'bg-indigo-600' },
  ];

  public currentStep: number = 1; // Variable pour gérer l'étape active

  private _unsubscribeAll: Subject<any> = new Subject<any>();

  constructor(
    private _formBuilder: FormBuilder,
    private _programCreationService: ProgramCreationService
  ) {}

  ngOnInit(): void {
    // Initialiser le formulaire pour l'étape 1
    this.step1Form = this._formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(5)]],
      acronym: [''],
      description: ['', [Validators.required, Validators.minLength(20)]],
      category: [null, Validators.required],
      aim: [null, Validators.required],
      currency: [null, Validators.required],
      totalAmountAllocated: [0, [Validators.required, Validators.min(1)]],
      participantCount: [0, [Validators.required, Validators.min(1)]],
      executionLocation: ['', Validators.required],
    });

    // Écouter les changements de valeur du formulaire pour sauvegarder dans le service
    this.step1Form.valueChanges.pipe(takeUntil(this._unsubscribeAll)).subscribe((formData) => {
      this._programCreationService.setStepData('step1', formData);
    });

    // Pré-remplir le formulaire si des données existent déjà dans le service
    const existingData = this._programCreationService.getProgramData().step1;
    if (existingData) {
      this.step1Form.patchValue(existingData);
    }
  }

  panelStates = {
    identity: true, // Ouvert par défaut
    mission: false,
    parameters: false,
  };

  togglePanel(panel: string) {
    this.panelStates[panel] = !this.panelStates[panel];
  }

  //  pour gérer le stepper
  // Méthode pour passer à l'étape suivante
  nextStep() {
    if (this.currentStep < this.steps.length) {
      this.currentStep++;
    }
  }

  // Méthode pour revenir à l'étape précédente
  previousStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  // Méthode pour aller à une étape spécifique
  goToStep(step: number) {
    if (step >= 1 && step <= this.steps.length) {
      this.currentStep = step;
    }
  }

  ngOnDestroy(): void {
    this._unsubscribeAll.next(null);
    this._unsubscribeAll.complete();
  }
}
