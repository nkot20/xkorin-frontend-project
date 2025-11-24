import { Injectable } from '@angular/core';
import { Observable, ReplaySubject, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Profil, ProfilResponse } from './profil.types';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProfilService {
  pathProfil = '/sub-category';

  private _profils: ReplaySubject<ProfilResponse[]> = new ReplaySubject<ProfilResponse[]>();

  /**
   * Constructor
   */
  constructor(private _httpClient: HttpClient) {}

  get profils$(): Observable<ProfilResponse[]> {
    return this._profils.asObservable();
  }

  getProfils(): Observable<ProfilResponse[]> {
    return this._httpClient.get<ProfilResponse[]>(environment.apiBackOffice + this.pathProfil).pipe(
      tap((response: ProfilResponse[]) => {
        this._profils.next(response);
      })
    );
  }
}
