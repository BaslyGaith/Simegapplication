import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Iteration } from '../../Models/iteration';

@Injectable({
    providedIn: 'root'
})
export class IterationService {
    private baseUrl = 'http://localhost:8082/api/Iteration';

    constructor(private http: HttpClient) { }

    create(iteration: Iteration, lotId: number): Observable<Iteration> {
        return this.http.post<Iteration>(`${this.baseUrl}/${lotId}`, iteration);
    }

    update(id: number, iteration: Iteration): Observable<Iteration> {
        return this.http.put<Iteration>(`${this.baseUrl}/${id}`, iteration);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    get(id: number): Observable<Iteration> {
        return this.http.get<Iteration>(`${this.baseUrl}/${id}`);
    }

    getAll(): Observable<Iteration[]> {
        return this.http.get<Iteration[]>(this.baseUrl);
    }
}
