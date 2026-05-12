import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Settlement } from '../models/settlement';

@Injectable({
  providedIn: 'root'
})
export class SettlementService {

  private apiUrl = 'http://localhost:5114/api/Settlements';

  constructor(private http: HttpClient) {}

  getSettlements(): Observable<Settlement[]> {
    return this.http.get<Settlement[]>(this.apiUrl);
  }

  addSettlement(settlement: any): Observable<string> {
    return this.http.post(this.apiUrl, settlement, {
      responseType: 'text'
    });
  }
}
