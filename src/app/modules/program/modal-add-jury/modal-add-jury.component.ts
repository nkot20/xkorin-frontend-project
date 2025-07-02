import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@ngneat/transloco';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CreateJuryMember, JuryRoles } from '../../../core/jury/jury.types';

@Component({
  selector: 'app-modal-add-jury',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    TranslocoModule,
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
    { value: JuryRoles.PRESIDENT, label: 'Président du jury' },
    { value: JuryRoles.EVALUATOR, label: 'Évaluateur' },
    { value: JuryRoles.REPORTER, label: 'Rapporteur' }
  ];

  selectedRoles: string[] = [];

  constructor(private fb: FormBuilder) {
    this.juryForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      mobile_no: ['', [Validators.required]],
      areaOfExpertise: [''],
      companyName: [''],
      expirationDate: ['', [Validators.required]],
      roles: [[], [this.validateRoles.bind(this)]]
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
      const formData: CreateJuryMember = { 
        name: this.juryForm.value.name,
        email: this.juryForm.value.email,
        mobile_no: this.juryForm.value.mobile_no,
        areaOfExpertise: this.juryForm.value.areaOfExpertise,
        companyName: this.juryForm.value.companyName,
        roles: this.selectedRoles
      };
      
      // Format the expiration date to ISO string with end of day time
      const expirationDate = this.juryForm.value.expirationDate;
      if (expirationDate) {
        const selectedDate = new Date(expirationDate);
        // Set time to 23:59:59.999 and convert to ISO string
        selectedDate.setHours(23, 59, 59, 999);
        (formData as any).expirationDate = selectedDate.toISOString();
      }
      
      this.save.emit(formData);
      this.onClose();
    } else {
      // Mark all fields as touched to show validation errors
      this.juryForm.markAllAsTouched();
    }
  }

  onRoleChange(event: any, role: string): void {
    if (event.target.checked) {
      this.selectedRoles.push(role);
    } else {
      const index = this.selectedRoles.indexOf(role);
      if (index > -1) {
        this.selectedRoles.splice(index, 1);
      }
    }
    
    // Update the form control value
    this.juryForm.patchValue({ roles: this.selectedRoles });
  }

  isRoleSelected(role: string): boolean {
    return this.selectedRoles.includes(role);
  }

  private getTagFromFunction(func: string): string {
    switch (func) {
      case JuryRoles.PRESIDENT: return 'Président du jury';
      case JuryRoles.EVALUATOR: return 'Évaluateur';
      case JuryRoles.REPORTER: return 'Rapporteur';
      default: return 'Évaluateur';
    }
  }

  private getTagBgFromFunction(func: string): string {
    switch (func) {
      case JuryRoles.PRESIDENT: return '#E0E7FF';
      case JuryRoles.EVALUATOR: return '#E5E7EB';
      case JuryRoles.REPORTER: return '#FEF3C7';
      default: return '#E5E7EB';
    }
  }

  private getTagTextFromFunction(func: string): string {
    switch (func) {
      case JuryRoles.PRESIDENT: return '#2563EB';
      case JuryRoles.EVALUATOR: return '#374151';
      case JuryRoles.REPORTER: return '#D97706';
      default: return '#374151';
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.juryForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  validateRoles(control: any): { [key: string]: any } | null {
    const validRoles = [JuryRoles.PRESIDENT, JuryRoles.EVALUATOR, JuryRoles.REPORTER];
    const roles = control.value || [];
    
    if (roles.length === 0) {
      return { 'required': true };
    }
    
    // Check if all selected roles are valid
    const hasInvalidRole = roles.some((role: string) => !validRoles.includes(role as JuryRoles));
    if (hasInvalidRole) {
      return { 'invalidRoles': true };
    }
    
    return null;
  }
} 