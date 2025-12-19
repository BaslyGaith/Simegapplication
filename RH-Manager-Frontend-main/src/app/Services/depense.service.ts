import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Depense } from '../Models/depense';

const API_URL = 'http://localhost:8082/api/depenses';

@Injectable({
    providedIn: 'root'
})
export class DepenseService {

    constructor(private http: HttpClient) { }

    createDepense(depense: Depense, employeeId: number): Observable<Depense> {
        return this.http.post<Depense>(`${API_URL}/${employeeId}`, depense);
    }

    updateStatus(id: number, status: string, comment: string): Observable<Depense> {
        return this.http.put<Depense>(`${API_URL}/${id}/status?status=${status}&comment=${comment}`, {});
    }

    getAllDepenses(): Observable<Depense[]> {
        return this.http.get<Depense[]>(API_URL);
    }

    getDepensesByEmployee(employeeId: number): Observable<Depense[]> {
        return this.http.get<Depense[]>(`${API_URL}/employee/${employeeId}`);
    }

    deleteDepense(id: number): Observable<void> {
        return this.http.delete<void>(`${API_URL}/${id}`);
    }
}
