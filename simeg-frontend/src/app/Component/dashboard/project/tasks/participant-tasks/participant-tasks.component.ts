import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { TaskService } from '../../../../../Services/task.service';
import { TokenStorageService } from '../../../../../Services/token.service';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';

@Component({
    selector: 'app-participant-tasks',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        MatIconModule,
        MatButtonModule,
        MatProgressBarModule
    ],
    templateUrl: './participant-tasks.component.html',
    styleUrls: ['./participant-tasks.component.css']
})
export class ParticipantTasksComponent implements OnInit {
    tasks: any[] = [];
    isLoading: boolean = true;
    userId: number | null = null;

    constructor(
        private taskService: TaskService,
        private tokenStorage: TokenStorageService,
        private router: Router
    ) { }

    ngOnInit(): void {
        const user = this.tokenStorage.getUser(); // Returns number | null
        if (user !== null) {
            if (typeof user === 'number') {
                this.userId = user;
            } else if (typeof user === 'string') {
                this.userId = parseInt(user);
            } else {
                // fallback if it somehow returns an object despite signature
                this.userId = (user as any).id || (user as any).user_id;
            }

            if (this.userId) {
                this.loadTasks();
            } else {
                console.error('UserId is null or invalid');
                this.isLoading = false;
            }
        } else {
            this.isLoading = false;
        }
    }

    loadTasks() {
        this.isLoading = true;
        if (!this.userId) return;
        this.taskService.getTasksByParticipantId(this.userId).subscribe(
            (data) => {
                this.tasks = data;
                this.isLoading = false;
            },
            (error) => {
                console.error('Error fetching participant tasks:', error);
                this.isLoading = false;
            }
        );
    }

    getPriorityColor(priority: string): string {
        switch (priority.toLowerCase()) {
            case 'high': return 'warn';
            case 'medium': return 'accent';
            case 'low': return 'primary';
            default: return '';
        }
    }

    getStatusColor(status: string): string {
        switch (status) {
            case 'OPEN': return 'primary';
            case 'IN_PROGRESS': return 'accent';
            case 'RESOLVED': return 'warn';
            default: return '';
        }
    }

    // Count the remaining Subtasks
    countCheckList(item: any) {
        let count = 0;
        if (item.sousTaches && item.sousTaches.length > 0) {
            item.sousTaches.forEach((sub: any) => {
                if (sub.isChecked || sub.checked) {
                    count++;
                }
            });
            return count + '/' + item.sousTaches.length;
        } else {
            return '0/0';
        }
    }
}
