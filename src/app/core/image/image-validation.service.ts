import { Injectable } from '@angular/core';

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

@Injectable({ providedIn: 'root' })
export class ImageValidationService {
  // Allowed extensions and max size (5MB by default)
  private readonly allowedExtensions = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp']);
  private readonly allowedMimePrefixes = ['image/'];
  private readonly maxBytes = 5 * 1024 * 1024; // 5MB

  validate(file: File): ImageValidationResult {
    if (!file) {
      return { valid: false, error: 'No file selected.' };
    }

    // Size check
    if (file.size <= 0) {
      return { valid: false, error: 'File is empty.' };
    }
    if (file.size > this.maxBytes) {
      return {
        valid: false,
        error: `File is too large. Max ${(this.maxBytes / (1024 * 1024)).toFixed(0)}MB.`,
      };
    }

    // MIME check
    const typeOk = this.allowedMimePrefixes.some((prefix) => (file.type || '').startsWith(prefix));
    if (!typeOk) {
      return { valid: false, error: 'Unsupported file type. Please select an image.' };
    }

    // Extension check
    const name = file.name || '';
    const ext = name.split('.').pop()?.toLowerCase() || '';
    if (!this.allowedExtensions.has(ext)) {
      return {
        valid: false,
        error: `Unsupported extension .${ext}. Allowed: ${Array.from(this.allowedExtensions).join(
          ', '
        )}.`,
      };
    }

    return { valid: true };
  }
}
