import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Evaluation } from '../Models/evaluation';

@Injectable({
    providedIn: 'root'
})
export class EvaluationService {
    private apiUrl = 'http://localhost:8082/api/evaluations';

    constructor(private http: HttpClient) { }

    // Create new evaluation
    create(evaluation: Evaluation): Observable<Evaluation> {
        return this.http.post<Evaluation>(this.apiUrl, evaluation);
    }

    // Update evaluation
    update(id: number, evaluation: Evaluation): Observable<Evaluation> {
        return this.http.put<Evaluation>(`${this.apiUrl}/${id}`, evaluation);
    }

    // Delete evaluation
    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    // Get by ID
    getById(id: number): Observable<Evaluation> {
        return this.http.get<Evaluation>(`${this.apiUrl}/${id}`);
    }

    // Get all evaluations
    getAll(): Observable<Evaluation[]> {
        return this.http.get<Evaluation[]>(this.apiUrl);
    }

    // Get evaluations for an employee
    getByEmployee(userId: number): Observable<Evaluation[]> {
        return this.http.get<Evaluation[]>(`${this.apiUrl}/employee/${userId}`);
    }

    // Get evaluations by evaluator
    getByEvaluator(evaluateurId: number): Observable<Evaluation[]> {
        return this.http.get<Evaluation[]>(`${this.apiUrl}/evaluator/${evaluateurId}`);
    }

    // Get evaluations for a team
    getByTeam(equipeId: number): Observable<Evaluation[]> {
        return this.http.get<Evaluation[]>(`${this.apiUrl}/team/${equipeId}`);
    }

    // Get evaluations by status
    getByStatus(status: string): Observable<Evaluation[]> {
        return this.http.get<Evaluation[]>(`${this.apiUrl}/status/${status}`);
    }

    // Submit evaluation (change status to PENDING)
    submit(id: number): Observable<Evaluation> {
        return this.http.patch<Evaluation>(`${this.apiUrl}/${id}/submit`, {});
    }

    // Complete evaluation (change status to COMPLETED)
    complete(id: number): Observable<Evaluation> {
        return this.http.patch<Evaluation>(`${this.apiUrl}/${id}/complete`, {});
    }

    // HR Validate (change status to VALIDATED_BY_HR)
    hrValidate(id: number): Observable<Evaluation> {
        return this.http.patch<Evaluation>(`${this.apiUrl}/${id}/hr-validate`, {});
    }

    // HR Reject (change status to REJECTED)
    hrReject(id: number, reason: string): Observable<Evaluation> {
        return this.http.patch<Evaluation>(`${this.apiUrl}/${id}/hr-reject?reason=${reason}`, {});
    }
}
