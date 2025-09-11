import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

// Définir une interface pour la structure complète des données du programme
export interface ProgramData {
  step1: any;
  step2: any;
  step3: any;
  step4: any;
  step5: any;
  organizationId: string | null;
}

const EMPTY_PROGRAM: ProgramData = {
  step1: null,
  step2: null,
  step3: null,
  step4: null,
  step5: null,
  organizationId: null,
};

@Injectable({
  providedIn: 'root',
})
export class ProgramCreationService {
  // BehaviorSubject pour conserver l'état du programme en cours de création
  private programDataSource = new BehaviorSubject<ProgramData>(EMPTY_PROGRAM);
  public programData$ = this.programDataSource.asObservable();

  constructor() {}

  // Méthode pour mettre à jour les données d'une étape spécifique
  public setStepData(step: keyof ProgramData, data: any): void {
    const currentProgramData = this.programDataSource.getValue();
    const updatedProgramData = {
      ...currentProgramData,
      [step]: data,
    };
    this.programDataSource.next(updatedProgramData);
  }

  // Méthode pour récupérer les données actuelles
  public getProgramData(): ProgramData {
    return this.programDataSource.getValue();
  }

  // Méthode pour réinitialiser le formulaire
  public reset(): void {
    this.programDataSource.next(EMPTY_PROGRAM);
  }
}
