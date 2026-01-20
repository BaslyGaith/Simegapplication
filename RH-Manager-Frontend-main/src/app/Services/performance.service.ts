import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { IndividualObjective, PerformanceCampaign } from '../Models/individual-objective.model';

@Injectable({
    providedIn: 'root'
})
export class PerformanceService {
    // Mocking backend state
    private objectivesSubject = new BehaviorSubject<IndividualObjective[]>([]);
    // Map<CreatorUserId, Campaign>
    private campaignsMap = new Map<number, PerformanceCampaign>();

    // Mock Hierarchy: [User] -> [Manager]
    // 1 (kktata) -> null (Top)
    // 2 (ilabidi) -> 1 (kktata)
    // 3 (mgbasly) -> 2 (ilabidi)
    // 4 (ibedoui) -> 2 (ilabidi)
    // 5 (kferah) -> 2 (ilabidi)
    private hierarchy = new Map<number, number>([
        [2, 1],
        [3, 2], [4, 2], [5, 2]
    ]);

    constructor(private http: HttpClient) {
        this.loadDemoData();
    }

    private loadDemoData() {
        // Clear state initially
        this.campaignsMap.clear();
        this.objectivesSubject.next([]);
    }

    // --- Campaign Logic ---

    // 1. Get the campaign that allows ME to enter MY objectives (Created by my N+1)
    getMyEvaluationCampaign(myId: number): Observable<PerformanceCampaign | undefined> {
        const managerId = this.hierarchy.get(myId);
        if (!managerId) return of(undefined); // Top level or unassigned
        return of(this.campaignsMap.get(managerId));
    }

    // 2. Get the campaign I created for MY TEAM
    getMyTeamCampaign(myId: number): Observable<PerformanceCampaign | undefined> {
        return of(this.campaignsMap.get(myId));
    }

    // 3. Create a campaign for MY TEAM
    createCampaign(creatorId: number, campaign: PerformanceCampaign): Observable<PerformanceCampaign> {
        const newCampaign = { ...campaign, id: Date.now() };
        this.campaignsMap.set(creatorId, newCampaign);
        return of(newCampaign);
    }

    // 4. Check if I am a manager (Do I have people reporting to me?)
    // 4. Check if I am a manager (Do I have people reporting to me?)
    hasSubordinates(userId: number): boolean {
        // Check if anyone has userId as their manager
        for (let [emp, mgr] of this.hierarchy.entries()) {
            if (mgr === userId) return true;
        }
        return false;
    }

    // 5. Get list of user IDs that report to me
    getDirectReports(managerId: number): number[] {
        const reports: number[] = [];
        for (let [emp, mgr] of this.hierarchy.entries()) {
            if (mgr === managerId) {
                reports.push(emp);
            }
        }
        return reports;
    }

    // --- Objective Methods ---
    getObjectivesForUser(userId: number): Observable<IndividualObjective[]> {
        // Filter by user ID
        const all = this.objectivesSubject.value;
        return of(all.filter(o => o.userId === userId));
    }

    saveObjective(objective: IndividualObjective): Observable<IndividualObjective> {
        const current = this.objectivesSubject.value;
        if (objective.id) {
            // Update
            const index = current.findIndex(o => o.id === objective.id);
            if (index !== -1) {
                current[index] = objective;
                this.objectivesSubject.next([...current]);
                return of(objective);
            }
        } else {
            // Create
            const newObj = { ...objective, id: Date.now() };
            this.objectivesSubject.next([...current, newObj]);
            return of(newObj);
        }
        return of(objective);
    }

    deleteObjective(id: number): Observable<void> {
        const current = this.objectivesSubject.value;
        const filtered = current.filter(o => o.id !== id);
        this.objectivesSubject.next(filtered);
        return of(void 0);
    }

    validateObjective(id: number): Observable<void> {
        const current = this.objectivesSubject.value;
        const obj = current.find(o => o.id === id);
        if (obj) {
            obj.status = 'Validated';
            this.objectivesSubject.next([...current]);
        }
        return of(void 0);
    }

    remodifyObjective(id: number): Observable<void> {
        const current = this.objectivesSubject.value;
        const obj = current.find(o => o.id === id);
        if (obj) {
            obj.status = 'Remodified';
            this.objectivesSubject.next([...current]);
        }
        return of(void 0);
    }
}
