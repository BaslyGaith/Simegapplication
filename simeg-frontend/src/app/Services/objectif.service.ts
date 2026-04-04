import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Objectif } from '../Models/objectif';

@Injectable({
    providedIn: 'root'
})
export class ObjectifService {
    private apiUrl = 'http://localhost:8082/api/objectifs';

    constructor(private http: HttpClient) { }

    // Create new objective
    create(objectif: Objectif): Observable<Objectif> {
        return this.http.post<Objectif>(this.apiUrl, objectif);
    }

    // Update objective
    update(id: number, objectif: Objectif): Observable<Objectif> {
        return this.http.put<Objectif>(`${this.apiUrl}/${id}`, objectif);
    }

    // Delete objective
    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    // Get by ID
    getById(id: number): Observable<Objectif> {
        return this.http.get<Objectif>(`${this.apiUrl}/${id}`);
    }

    // Get all objectives
    getAll(): Observable<Objectif[]> {
        return this.http.get<Objectif[]>(this.apiUrl);
    }

    // Get objectives for a user
    getByUser(userId: number): Observable<Objectif[]> {
        return this.http.get<Objectif[]>(`${this.apiUrl}/user/${userId}`);
    }

    // Get objectives for a team
    getByTeam(equipeId: number): Observable<Objectif[]> {
        return this.http.get<Objectif[]>(`${this.apiUrl}/team/${equipeId}`);
    }

    // Get objectives by status
    getByStatus(status: string): Observable<Objectif[]> {
        return this.http.get<Objectif[]>(`${this.apiUrl}/status/${status}`);
    }

    // Update progress
    updateProgress(id: number, progress: number): Observable<Objectif> {
        return this.http.patch<Objectif>(`${this.apiUrl}/${id}/progress`, { progress });
    }

    // Change status
    changeStatus(id: number, status: string): Observable<Objectif> {
        return this.http.patch<Objectif>(`${this.apiUrl}/${id}/status`, { status });
    }
}
