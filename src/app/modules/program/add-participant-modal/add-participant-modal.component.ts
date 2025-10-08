import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ProgramService } from 'app/core/program/program.service';


@Component({
  selector: 'app-add-participant-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-participant-modal.component.html',
  styleUrls: ['./add-participant-modal.component.scss']
})
export class AddParticipantModalComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<any>();
  
  participantForm: FormGroup;
  _programService: ProgramService;
  constructor(private fb: FormBuilder) {
    this.participantForm = this.fb.group({
      //name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email, Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)]],
      tel: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s\-\(\)]{8,15}$/)]],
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
  
  
  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }


}
