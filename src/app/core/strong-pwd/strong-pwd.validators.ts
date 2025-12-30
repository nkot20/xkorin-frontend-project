import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function strongPasswordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    if (!value) {
      return null;
    }

    // Minimum 8 characters
    const hasMinLength = value.length >= 8;

    // At least one uppercase letter
    const hasUpperCase = /[A-Z]/.test(value);

    // At least one lowercase letter
    const hasLowerCase = /[a-z]/.test(value);

    // At least one number
    const hasNumeric = /[0-9]/.test(value);

    // At least one special character
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value);

    const passwordValid = hasMinLength && hasUpperCase && hasLowerCase && hasNumeric && hasSpecialChar;

    return !passwordValid ? { strongPassword: true } : null;
  };
}