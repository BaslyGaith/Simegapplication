import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Notification {
    id: number;
    message: string;
    read: boolean;
    createdAt: string;
    type: string;
}

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private apiUrl = 'http://localhost:8082/api/notifications';

    // Subject to trigger refreshes
    public refreshNeeded$ = new BehaviorSubject<void>(undefined);

    constructor(private http: HttpClient) { }

    triggerRefresh() {
        this.refreshNeeded$.next();
    }

    getMyNotifications(): Observable<Notification[]> {
        return this.http.get<Notification[]>(`${this.apiUrl}`);
    }

    markAsRead(id: number): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/${id}/read`, {}).pipe(
            tap(() => this.triggerRefresh())
        );
    }

    markAllAsRead(): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/read-all`, {}).pipe(
            tap(() => this.triggerRefresh())
        );
    }

    getSettings(): Observable<NotificationSettings> {
        return this.http.get<NotificationSettings>(`${this.apiUrl}/settings`);
    }

    updateSettings(settings: NotificationSettings): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/settings`, settings);
    }
}

export interface NotificationSettings {
    emailNotificationsEnabled: boolean;
    pushNotificationsEnabled: boolean;
    taskNotificationsEnabled: boolean;
    projectNotificationsEnabled: boolean;
    teamNotificationsEnabled: boolean;
}

export interface NotificationSettings {
    emailNotificationsEnabled: boolean;
    pushNotificationsEnabled: boolean;
    taskNotificationsEnabled: boolean;
    projectNotificationsEnabled: boolean;
    teamNotificationsEnabled: boolean;
}
