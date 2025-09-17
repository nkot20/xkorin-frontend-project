import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from 'environments/environment';
import { Currency, CurrencyApiResponse } from './currency.types';

@Injectable({
  providedIn: 'root',
})
export class CurrencyService {
  private readonly baseUrl = environment.apiBackOffice;

  constructor(private http: HttpClient) {}

  /** Fetch all currencies */
  getCurrencies(): Observable<Currency[]> {
    return this.http
      .get<CurrencyApiResponse>(`${this.baseUrl}currency`)
      .pipe(map((res) => res.data ?? []));
  }
}
