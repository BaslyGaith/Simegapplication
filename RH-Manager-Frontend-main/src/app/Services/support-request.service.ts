import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class SupportRequestService {
    private apiUrl = 'http://localhost:8082/api/support-requests';

    constructor(private http: HttpClient) { }

    createSupportRequest(request: { title: string, description: string, requestType: string }): Observable<any> {
        return this.http.post(this.apiUrl, request);
    }

    getMyRequests(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/my-requests`);
    }

    getTeamRequests(teamName: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/team/${teamName}`);
    }

    getRequestTypes(teamCategory: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/types/${teamCategory}`);
    }

    getTeams(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/teams`);
    }
}
