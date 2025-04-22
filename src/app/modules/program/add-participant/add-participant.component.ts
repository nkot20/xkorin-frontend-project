import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';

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
  
  constructor(private fb: FormBuilder) {
    this.participantForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', Validators.required],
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
    }
  }
  

}
