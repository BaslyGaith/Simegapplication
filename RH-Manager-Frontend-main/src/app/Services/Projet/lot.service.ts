import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Lot } from '../../Models/lot';

@Injectable({
    providedIn: 'root'
})
export class LotService {
    private baseUrl = 'http://localhost:8082/api/Lot';

    constructor(private http: HttpClient) { }

    create(lot: Lot, projectId: number): Observable<Lot> {
        return this.http.post<Lot>(`${this.baseUrl}/${projectId}`, lot);
    }

    update(id: number, lot: Lot): Observable<Lot> {
        return this.http.put<Lot>(`${this.baseUrl}/${id}`, lot);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    get(id: number): Observable<Lot> {
        return this.http.get<Lot>(`${this.baseUrl}/${id}`);
    }

    getAll(): Observable<Lot[]> {
        return this.http.get<Lot[]>(this.baseUrl);
    }
}
