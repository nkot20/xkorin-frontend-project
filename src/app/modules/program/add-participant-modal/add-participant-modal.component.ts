import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-add-participant-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './add-participant-modal.component.html',
  styleUrls: ['./add-participant-modal.component.scss']
})
export class AddParticipantModalComponent {
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<any>();
  
  participantForm: FormGroup;
  
  constructor(private readonly fb: FormBuilder) {
    this.participantForm = this.fb.group({
      name:  ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      companyName: ['', Validators.required],
      promoterName: ['', Validators.required]
    });
  }
  
  onClose(): void {
    this.close.emit();
  }
  
  onSubmit(): void {
    if (this.participantForm.valid) {
      this.submit.emit(this.participantForm.value);
    } else {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.participantForm.controls).forEach(key => {
        this.participantForm.get(key).markAsTouched();
      });
    }
  }
}
