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

// Interface for contact form
interface ContactForm {
    firstName: string;
    lastName: string;
    email: string;
    message: string;
}

// Interface for contact information
interface ContactInfo {
    phone: string;
    email: string;
    location: string;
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
    // Contact information data
    contactInfo: ContactInfo = {
        phone: '+237 699999999',
        email: 'contact@mktmoveralls',
        location: 'Cameroon, Yaoundé',
    };

    // Initialize contact form
    contactForm: FormGroup;

    constructor(private fb: FormBuilder) {
        this.contactForm = this.fb.group({
            firstName: [''],
            lastName: [''],
            email: [''],
            message: [''],
        });
    }

    // Handle form submission
    onSubmit(): void {
        if (this.contactForm.valid) {
            console.log('Form submitted:', this.contactForm.value);
            // Add your form submission logic here
        }
    }
}
