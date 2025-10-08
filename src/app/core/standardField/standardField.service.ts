import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { StandardField } from './standardField.types';

@Injectable({
  providedIn: 'root',
})
export class StandardFieldService {
  constructor(private _httpClient: HttpClient) {}

  createStandardField(payload: StandardField): Observable<StandardField> {
    return this._httpClient.post<StandardField>(`${environment.api}/standard-field`, payload);
  }

  /**
   * Gets the list of standard fields
   */
  getStandardFields(): Observable<StandardField[]> {
    return this._httpClient
      .get<{ success: boolean; message: string; data: StandardField[] }>(
        `${environment.api}standard-field`
      )
      .pipe(
        map((response) => response.data) // Extract the 'data' array from the response
      );
  }
}
