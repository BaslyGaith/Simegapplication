import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LeaveRequest } from '../Models/leave-request';

@Injectable({
    providedIn: 'root'
})
export class LeaveRequestService {

    private apiUrl = 'http://localhost:8082/api/leave-requests';

    constructor(private http: HttpClient) { }

    // Create a new leave request
    createRequest(request: LeaveRequest, requesterId: number): Observable<LeaveRequest> {
        return this.http.post<LeaveRequest>(`${this.apiUrl}/${requesterId}`, request);
    }

    createRequestWithFile(request: LeaveRequest, requesterId: number, file: File): Observable<LeaveRequest> {
        const formData = new FormData();
        formData.append('request', JSON.stringify(request));
        formData.append('file', file);
        return this.http.post<LeaveRequest>(`${this.apiUrl}/with-file/${requesterId}`, formData);
    }

    // Get all leave requests (admin)
    getAllRequests(): Observable<LeaveRequest[]> {
        return this.http.get<LeaveRequest[]>(this.apiUrl);
    }

    // Get request by ID
    getRequestById(id: number): Observable<LeaveRequest> {
        return this.http.get<LeaveRequest>(`${this.apiUrl}/${id}`);
    }

    // Get my requests
    getMyRequests(requesterId: number): Observable<LeaveRequest[]> {
        return this.http.get<LeaveRequest[]>(`${this.apiUrl}/my/${requesterId}`);
    }

    // Get pending requests for approval
    getPendingForApproval(approverId: number): Observable<LeaveRequest[]> {
        return this.http.get<LeaveRequest[]>(`${this.apiUrl}/pending/${approverId}`);
    }

    // Get all history for an approver
    getApproverHistory(approverId: number): Observable<LeaveRequest[]> {
        return this.http.get<LeaveRequest[]>(`${this.apiUrl}/history/${approverId}`);
    }

    // Count pending requests
    countPendingRequests(approverId: number): Observable<number> {
        return this.http.get<number>(`${this.apiUrl}/pending/count/${approverId}`);
    }

    // Approve a request
    approveRequest(requestId: number, approverId: number): Observable<LeaveRequest> {
        return this.http.patch<LeaveRequest>(`${this.apiUrl}/${requestId}/approve/${approverId}`, {});
    }

    // Reject a request
    rejectRequest(requestId: number, approverId: number, reason: string): Observable<LeaveRequest> {
        return this.http.patch<LeaveRequest>(`${this.apiUrl}/${requestId}/reject/${approverId}`, { reason });
    }

    // Cancel a request
    cancelRequest(requestId: number, requesterId: number): Observable<LeaveRequest> {
        return this.http.patch<LeaveRequest>(`${this.apiUrl}/${requestId}/cancel/${requesterId}`, {});
    }

    // Get calendar leaves (date range)
    getCalendarLeaves(startDate: string, endDate: string): Observable<LeaveRequest[]> {
        return this.http.get<LeaveRequest[]>(`${this.apiUrl}/calendar?startDate=${startDate}&endDate=${endDate}`);
    }

    // Get user's calendar leaves
    getUserCalendar(userId: number): Observable<LeaveRequest[]> {
        return this.http.get<LeaveRequest[]>(`${this.apiUrl}/calendar/user/${userId}`);
    }

    // Get all approved leaves (for Director General)
    getAllApprovedLeaves(): Observable<LeaveRequest[]> {
        return this.http.get<LeaveRequest[]>(`${this.apiUrl}/calendar/all`);
    }

    // Get employees on leave TODAY for a specific team
    getTodayLeavesForTeam(teamId: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/today/team/${teamId}`);
    }

    // Get employees on leave TODAY for all manager's teams
    getTodayLeavesForManager(managerId: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/today/manager/${managerId}`);
    }

    // Delete a request
    deleteRequest(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    // Get team calendar leaves for a month
    getTeamCalendar(managerId: number, month: number, year: number): Observable<LeaveRequest[]> {
        return this.http.get<LeaveRequest[]>(`${this.apiUrl}/team-calendar/${managerId}?month=${month}&year=${year}`);
    }

    // AI-Driven Risk Analysis
    analyzeRisk(requestId: number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${requestId}/analyze-risk`);
    }
}
