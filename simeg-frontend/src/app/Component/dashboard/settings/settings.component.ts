import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TokenStorageService } from '../../../Services/token.service';
import { UserService } from '../../../Services/user.service';

@Component({
    selector: 'app-settings',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatIconModule,
        MatSlideToggleModule,
        MatCardModule,
        MatSnackBarModule
    ],
    templateUrl: './settings.component.html',
    styleUrl: './settings.component.css'
})
export class SettingsComponent implements OnInit {
    userId!: number;
    notificationSettings = {
        emailNotifications: true,
        pushNotifications: true,
        taskAssignments: true,
        taskUpdates: true,
        comments: true,
        statusChanges: true,
        deadlineReminders: true,
        leaveRequests: true,
        teamUpdates: true,
        aiAssistant: true,
        directMessages: true,
        performanceReviews: true,
        systemAnnouncements: true,
        activityLogs: false
    };

    constructor(
        private tokenStorage: TokenStorageService,
        private userService: UserService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit() {
        this.userId = this.tokenStorage.getUser() as number;
        this.loadSettings();
    }

    loadSettings() {
        // Load settings from localStorage or backend
        const savedSettings = localStorage.getItem(`notificationSettings_${this.userId}`);
        if (savedSettings) {
            this.notificationSettings = JSON.parse(savedSettings);
        }
    }

    saveSettings() {
        // Save to localStorage (in production, save to backend)
        localStorage.setItem(`notificationSettings_${this.userId}`, JSON.stringify(this.notificationSettings));

        this.snackBar.open('Notification settings saved successfully', '✅', {
            duration: 2000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
        });
    }

    toggleAll(enabled: boolean) {
        Object.keys(this.notificationSettings).forEach(key => {
            (this.notificationSettings as any)[key] = enabled;
        });
    }
}
