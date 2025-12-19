import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Groupe } from '../Models/groupe';

@Injectable({
    providedIn: 'root'
})
export class GroupeService {
    private baseUrl = 'http://localhost:8082/api/Groups';

    constructor(private http: HttpClient) { }

    createGroupe(teamId: number, groupe: Groupe): Observable<Groupe> {
        return this.http.post<Groupe>(`${this.baseUrl}/team/${teamId}`, groupe);
    }

    updateGroupe(id: number, groupe: Groupe): Observable<Groupe> {
        return this.http.put<Groupe>(`${this.baseUrl}/${id}`, groupe);
    }

    deleteGroupe(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }

    getGroupe(id: number): Observable<Groupe> {
        return this.http.get<Groupe>(`${this.baseUrl}/${id}`);
    }

    getGroupesByTeam(teamId: number): Observable<Groupe[]> {
        return this.http.get<Groupe[]>(`${this.baseUrl}/team/${teamId}`);
    }

    migrateProjects(): Observable<string> {
        return this.http.post(`${this.baseUrl}/migrate`, {}, { responseType: 'text' });
    }
}
