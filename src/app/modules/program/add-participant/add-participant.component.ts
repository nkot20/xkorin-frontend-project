import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ProgramService } from 'app/core/program/program.service';

@Component({
  selector: 'app-add-participant',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-participant.component.html',
  styleUrls: ['./add-participant.component.scss']
})
export class AddParticipantComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<any>();
  
  participantForm: FormGroup;
  _programService: ProgramService;
  constructor(private fb: FormBuilder) {
    this.participantForm = this.fb.group({
      //name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      tel: ['', [Validators.required, Validators.pattern(/^[0-9]{15}$/)]],
      companyName: ['', Validators.required],
      promoterName: ['', Validators.required]
    });
  }
  
  onClose(): void {
    this.close.emit();
  }
  
  onSubmit(): void {
    if (this.participantForm.valid) {
      this.submitForm.emit(this.participantForm.value);
      this.participantForm.reset();
    } else {
      this.markFormGroupTouched(this.participantForm);
    }
  }
  
  // Méthode utilitaire pour marquer tous les champs comme touchés
  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

}
