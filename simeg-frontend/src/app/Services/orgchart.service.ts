import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { OrgChartNode } from '../Models/utilisateur';

const API_URL = 'http://localhost:8082/api/orgchart';

@Injectable({
    providedIn: 'root'
})
export class OrgChartService {

    constructor(private http: HttpClient) { }

    /**
     * Get the full organization tree starting from root
     */
    getOrgTree(): Observable<OrgChartNode> {
        return this.http.get<OrgChartNode>(`${API_URL}/tree`);
    }

    /**
     * Get the root director
     */
    getRootDirector(): Observable<OrgChartNode> {
        return this.http.get<OrgChartNode>(`${API_URL}/root`);
    }

    /**
     * Get a specific node with its subordinates
     */
    getNode(userId: number): Observable<OrgChartNode> {
        return this.http.get<OrgChartNode>(`${API_URL}/node/${userId}`);
    }

    /**
     * Get hierarchy path from user to root
     */
    getHierarchyPath(userId: number): Observable<OrgChartNode[]> {
        return this.http.get<OrgChartNode[]>(`${API_URL}/path/${userId}`);
    }

    /**
     * Assign a user to report to a supervisor
     */
    assignToSupervisor(userId: number, supervisorId: number): Observable<OrgChartNode> {
        return this.http.put<OrgChartNode>(`${API_URL}/assign/${userId}/to/${supervisorId}`, null);
    }

    /**
     * Remove a user from their supervisor
     */
    removeFromSupervisor(userId: number): Observable<OrgChartNode> {
        return this.http.delete<OrgChartNode>(`${API_URL}/unassign/${userId}`);
    }

    /**
     * Get all users not in the org chart
     */
    getUnassignedUsers(): Observable<OrgChartNode[]> {
        return this.http.get<OrgChartNode[]>(`${API_URL}/unassigned`);
    }

    /**
     * Get hierarchy history for a specific user
     */
    getHierarchyHistory(userId: number): Observable<any[]> {
        return this.http.get<any[]>(`${API_URL}/history/${userId}`);
    }
}
