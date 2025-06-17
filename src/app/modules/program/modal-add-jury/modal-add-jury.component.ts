import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { JuryFormData } from '../../../core/jury/jury.types';

@Component({
  selector: 'app-modal-add-jury',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './modal-add-jury.component.html',
  styleUrls: ['./modal-add-jury.component.scss']
})
export class ModalAddJuryComponent implements OnInit {
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();
  
  isOpen = true;
  juryForm: FormGroup;
  
  juryFunctions = [
    { value: 'president', label: 'Jury\'s president' },
    { value: 'assessor', label: 'Assessor' },
    { value: 'observer', label: 'Observer' }
  ];

  constructor(private fb: FormBuilder) {
    this.juryForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required]],
      areaOfExpertise: [''],
      companyName: [''],
      juryFunction: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {}

  onClose(): void {
    this.isOpen = false;
    this.close.emit();
  }

  onCancel(): void {
    this.onClose();
  }

  onSave(): void {
    if (this.juryForm.valid) {
      const formData: any = this.juryForm.value as any;
      
      this.save.emit(formData);
      this.onClose();
    } else {
      // Mark all fields as touched to show validation errors
      this.juryForm.markAllAsTouched();
    }
  }

  private getTagFromFunction(func: string): string {
    switch (func) {
      case 'president': return 'Jury\'s president';
      case 'assessor': return 'Assessor';
      case 'observer': return 'Observer';
      default: return 'Assessor';
    }
  }

  private getTagBgFromFunction(func: string): string {
    switch (func) {
      case 'president': return '#E0E7FF';
      case 'assessor': return '#E5E7EB';
      case 'observer': return '#FEF3C7';
      default: return '#E5E7EB';
    }
  }

  private getTagTextFromFunction(func: string): string {
    switch (func) {
      case 'president': return '#2563EB';
      case 'assessor': return '#374151';
      case 'observer': return '#D97706';
      default: return '#374151';
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.juryForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
} 