import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Phase } from '../../Models/phase';

@Injectable({
    providedIn: 'root'
})
export class PhaseService {
    private baseUrl = 'http://localhost:8082/api/Phase';

    constructor(private http: HttpClient) { }

    create(phase: Phase, iterationId: number): Observable<Phase> {
        return this.http.post<Phase>(`${this.baseUrl}/${iterationId}`, phase);
    }

    update(id: number, phase: Phase): Observable<Phase> {
        return this.http.put<Phase>(`${this.baseUrl}/${id}`, phase);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    get(id: number): Observable<Phase> {
        return this.http.get<Phase>(`${this.baseUrl}/${id}`);
    }

    getAll(): Observable<Phase[]> {
        return this.http.get<Phase[]>(this.baseUrl);
    }
}
