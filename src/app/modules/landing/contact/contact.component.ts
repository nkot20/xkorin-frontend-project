// contact.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

// Interface for demo request form
interface DemoForm {
  fullName: string;
  workEmail: string;
  organization: string;
  country: string;
  measurementGoals: string;
}

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
})
export class ContactComponent {
  // Demo request form
  demoForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.demoForm = this.fb.group({
      fullName: ['', Validators.required],
      workEmail: ['', [Validators.required, Validators.email]],
      organization: ['', Validators.required],
      country: ['', Validators.required],
      measurementGoals: ['', Validators.required],
    });
  }

  // Handle demo form submission
  onDemoSubmit(): void {
    if (this.demoForm.valid) {
      console.log('Demo request submitted:', this.demoForm.value);
      // Add your demo request logic here
    }
  }
}
