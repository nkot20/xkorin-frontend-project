import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ErrorHandlingService } from '../error/error-handling.service';

export interface ContactFormRequest {
  fullName: string;
  workEmail: string;
  organization: string;
  country: string;
  measurementGoal: string;
}

export interface ContactFormResponse {
  success: boolean;
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ContactService {
  constructor(
    private _httpClient: HttpClient,
    private _errorHandlingService: ErrorHandlingService
  ) {}

  /**
   * Submit contact form
   */
  submitContactForm(payload: ContactFormRequest): Observable<ContactFormResponse> {
    return this._httpClient
      .post<ContactFormResponse>(`${environment.api}contact-form`, payload)
      .pipe(
        catchError((error) => {
          const processedError = this._errorHandlingService.processError(error);
          return throwError(() => processedError);
        })
      );
  }
}
