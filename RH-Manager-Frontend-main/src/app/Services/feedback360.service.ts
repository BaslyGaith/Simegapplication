import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Feedback360, FeedbackResponse, FeedbackStatus, AggregatedResults } from '../Models/feedback360.model';

const API_URL = 'http://localhost:8082/api/feedback360';

/**
 * Service for managing 360-degree feedback cycles
 */
@Injectable({
    providedIn: 'root'
})
export class Feedback360Service {

    constructor(private http: HttpClient) { }

    /**
     * Create a new 360 feedback cycle
     */
    createFeedback360(feedback: Feedback360): Observable<Feedback360> {
        return this.http.post<Feedback360>(API_URL, feedback);
    }

    /**
     * Get feedback cycle by ID
     */
    getFeedback360ById(id: number): Observable<Feedback360> {
        return this.http.get<Feedback360>(`${API_URL}/${id}`);
    }

    /**
     * Get all feedback cycles for a user (as target)
     */
    getAllForUser(userId: number, page: number = 0, size: number = 10): Observable<any> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());
        return this.http.get(`${API_URL}/user/${userId}`, { params });
    }

    /**
     * Get all feedback cycles related to a user
     */
    getAllRelatedToUser(userId: number, page: number = 0, size: number = 10): Observable<any> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());
        return this.http.get(`${API_URL}/related/${userId}`, { params });
    }

    /**
     * Update feedback cycle status
     */
    updateStatus(feedbackId: number, status: FeedbackStatus): Observable<Feedback360> {
        const params = new HttpParams().set('status', status);
        return this.http.patch<Feedback360>(`${API_URL}/${feedbackId}/status`, null, { params });
    }

    /**
     * Submit a feedback response
     */
    submitResponse(response: FeedbackResponse): Observable<FeedbackResponse> {
        return this.http.post<FeedbackResponse>(`${API_URL}/${response.feedback360.id}/respond`, response);
    }

    /**
     * Get all responses for a feedback cycle
     */
    getResponsesForFeedback(feedbackId: number): Observable<FeedbackResponse[]> {
        return this.http.get<FeedbackResponse[]>(`${API_URL}/${feedbackId}/responses`);
    }

    /**
     * Get pending feedback requests for a user
     */
    getPendingFeedbackForUser(userId: number): Observable<Feedback360[]> {
        return this.http.get<Feedback360[]>(`${API_URL}/pending/${userId}`);
    }

    /**
     * Get aggregated results for a feedback cycle
     */
    getAggregatedResults(feedbackId: number): Observable<AggregatedResults> {
        return this.http.get<AggregatedResults>(`${API_URL}/${feedbackId}/results`);
    }

    /**
     * Close a feedback cycle
     */
    closeFeedback360(feedbackId: number): Observable<Feedback360> {
        return this.http.patch<Feedback360>(`${API_URL}/${feedbackId}/close`, null);
    }

    /**
     * Check if user has already submitted response
     */
    hasUserResponded(feedbackId: number, userId: number): Observable<boolean> {
        return this.http.get<boolean>(`${API_URL}/${feedbackId}/has-responded/${userId}`);
    }

    /**
     * Get all feedback cycles by status
     */
    getFeedbackByStatus(status: FeedbackStatus): Observable<Feedback360[]> {
        return this.http.get<Feedback360[]>(`${API_URL}/status/${status}`);
    }
}
