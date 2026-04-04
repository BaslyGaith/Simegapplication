import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { PerformanceObjective, PerformanceCampaign } from '../Models/individual-objective.model';
import { map, tap } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class PerformanceService {
    private apiUrl = 'http://localhost:8082/api/performance-campaign';
    private evalUrl = 'http://localhost:8082/api/evaluations';

    constructor(private http: HttpClient) { }

    // --- Campaign Logic (RH/Admin Only) ---

    getActiveCampaign(): Observable<PerformanceCampaign> {
        return this.http.get<PerformanceCampaign>(`${this.apiUrl}/active`);
    }

    getAllCampaigns(): Observable<PerformanceCampaign[]> {
        return this.http.get<PerformanceCampaign[]>(this.apiUrl);
    }

    createCampaign(campaign: PerformanceCampaign): Observable<PerformanceCampaign> {
        return this.http.post<PerformanceCampaign>(this.apiUrl, campaign);
    }

    toggleCampaign(id: number): Observable<PerformanceCampaign> {
        return this.http.patch<PerformanceCampaign>(`${this.apiUrl}/${id}/toggle`, {});
    }

    closeCampaign(id: number): Observable<PerformanceCampaign> {
        return this.http.patch<PerformanceCampaign>(`${this.apiUrl}/${id}/inactive`, {});
    }

    // --- Evaluation Logic (Employee/Manager/RH) ---

    getEvaluationForUserAndCampaign(userId: number, campaignId: number): Observable<any[]> {
        // For simplicity, let's assume one evaluation/sheet per user per campaign
        return this.http.get<any[]>(`${this.evalUrl}/employee/${userId}`).pipe(
            map(evals => evals.filter(e => e.campaign && e.campaign.id === campaignId))
        );
    }

    getUserEvaluations(userId: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.evalUrl}/employee/${userId}`);
    }

    saveEvaluation(evaluation: any): Observable<any> {
        if (evaluation.id) {
            return this.http.put(`${this.evalUrl}/${evaluation.id}`, evaluation);
        } else {
            return this.http.post(this.evalUrl, evaluation);
        }
    }

    submitEvaluation(id: number): Observable<any> {
        return this.http.patch(`${this.evalUrl}/${id}/submit`, {});
    }

    validateN1(id: number): Observable<any> {
        return this.http.patch(`${this.evalUrl}/${id}/complete`, {});
    }

    requestModification(id: number, reason: string): Observable<any> {
        return this.http.patch(`${this.evalUrl}/${id}/hr-reject?reason=${reason}`, {});
    }

    finalValidateRH(id: number): Observable<any> {
        return this.http.patch(`${this.evalUrl}/${id}/hr-validate`, {});
    }

    // --- Helpers ---

    // We still need a way to check if someone has subordinates for the UI
    // But ideally the backend should provide this via UserService
}
