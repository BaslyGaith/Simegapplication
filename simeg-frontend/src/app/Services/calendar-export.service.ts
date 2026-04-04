import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://localhost:8082/api/calendar-export';

export interface TeamDTO {
    id: number;
    name: string;
    memberCount: number;
}

export interface UserDTO {
    id: number;
    name: string;
    role: string;
    department: string;
}

@Injectable({
    providedIn: 'root'
})
export class CalendarExportService {

    constructor(private http: HttpClient) { }

    /**
     * Get all teams for export selection
     */
    getTeams(): Observable<TeamDTO[]> {
        return this.http.get<TeamDTO[]>(`${API_URL}/teams`);
    }

    /**
     * Get all users for export selection
     */
    getUsers(): Observable<UserDTO[]> {
        return this.http.get<UserDTO[]>(`${API_URL}/users`);
    }

    /**
     * Export calendar for a specific user
     */
    exportUserCalendar(userId: number, format: 'csv' | 'excel', startDate?: string, endDate?: string): Observable<Blob> {
        let params = new HttpParams().set('format', format);
        if (startDate) params = params.set('startDate', startDate);
        if (endDate) params = params.set('endDate', endDate);

        return this.http.get(`${API_URL}/user/${userId}`, {
            params,
            responseType: 'blob'
        });
    }

    /**
     * Export calendar for a team
     */
    exportTeamCalendar(teamId: number, format: 'csv' | 'excel', startDate?: string, endDate?: string): Observable<Blob> {
        let params = new HttpParams().set('format', format);
        if (startDate) params = params.set('startDate', startDate);
        if (endDate) params = params.set('endDate', endDate);

        return this.http.get(`${API_URL}/team/${teamId}`, {
            params,
            responseType: 'blob'
        });
    }

    /**
     * Export calendar for all users
     */
    exportAllCalendars(format: 'csv' | 'excel', startDate?: string, endDate?: string): Observable<Blob> {
        let params = new HttpParams().set('format', format);
        if (startDate) params = params.set('startDate', startDate);
        if (endDate) params = params.set('endDate', endDate);

        return this.http.get(`${API_URL}/all`, {
            params,
            responseType: 'blob'
        });
    }

    /**
     * Public helper method to download the file
     */
    public downloadFile(blob: Blob, filename: string, format: 'csv' | 'excel'): void {
        const extension = format === 'excel' ? '.xls' : '.csv';
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename + extension;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }
}
