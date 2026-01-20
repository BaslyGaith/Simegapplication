
import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { TokenStorageService } from '../../../Services/token.service';
import { TeamService } from '../../../Services/team.service';
import { TaskService } from '../../../Services/task.service';
import { UserService } from '../../../Services/user.service';
import { LeaveRequestService } from '../../../Services/leave-request.service';

import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-manager-dashboard',
    standalone: true,
    imports: [
        CommonModule,
        MatIconModule,
        MatCardModule,
        MatButtonModule,
        MatProgressBarModule,
        MatTabsModule,
        MatChipsModule,
        MatMenuModule,
        DatePipe,
        RouterLink
    ],
    templateUrl: './manager-dashboard.component.html',
    styleUrls: ['./manager-dashboard.component.css']
})
export class ManagerDashboardComponent implements OnInit {
    loading: boolean = true;
    managedTeams: any[] = [];
    selectedTeam: any = null;

    // KPIs
    totalMembers: number = 0;
    membersOnLeave: any[] = [];
    pendingLeaves: number = 0;
    tasksOverdue: any[] = [];
    avgProgress: number = 0;

    // Lists
    activeLeaves: any[] = [];
    urgentTasks: any[] = [];
    lowPerformanceMembers: any[] = []; // Placeholder logic
    memberWorkload: any[] = [];
    velocityData: any[] = [
        { day: 'Mon', count: 0, height: '0%' },
        { day: 'Tue', count: 0, height: '0%' },
        { day: 'Wed', count: 0, height: '0%' },
        { day: 'Thu', count: 0, height: '0%' },
        { day: 'Fri', count: 0, height: '0%' }
    ];

    constructor(
        public tokenStorage: TokenStorageService,
        private teamService: TeamService,
        private taskService: TaskService,
        private leaveRequestService: LeaveRequestService
    ) { }

    ngOnInit(): void {
        this.loadManagerData();
    }

    loadManagerData() {
        this.loading = true;
        const userId = this.tokenStorage.getUser();

        if (!userId) {
            console.error('User not logged in or invalid token');
            this.loading = false;
            return;
        }

        // 1. Get Teams Managed by User
        this.teamService.getAll().subscribe({
            next: (teams: any[]) => {
                this.managedTeams = teams.filter(t =>
                    (t.chef && t.chef.id === userId) ||
                    (t.director && t.director.id === userId)
                );

                if (this.managedTeams.length > 0) {
                    this.selectTeam(this.managedTeams[0]);
                } else {
                    this.loadPersonalView(userId as number);
                }
            },
            error: () => {
                this.loadPersonalView(userId as number);
            }
        });
    }

    loadPersonalView(userId: number) {
        this.selectedTeam = null;
        this.totalMembers = 1;
        this.taskService.getTasksByUserId(userId).subscribe({
            next: (tasks: any[]) => {
                this.processTaskData(tasks);
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            }
        });
    }

    selectTeam(team: any) {
        this.selectedTeam = team;
        this.loading = true;
        this.totalMembers = team.membres ? team.membres.length : 0;
        this.loadLeavesAndTasks(team);
    }

    loadLeavesAndTasks(team: any) {
        // 1. Fetch Employees on Leave TODAY for this team
        this.leaveRequestService.getTodayLeavesForTeam(team.id).subscribe({
            next: (leaves: any[]) => {
                this.activeLeaves = leaves;
                this.membersOnLeave = leaves.map(l => l.requester);
            },
            error: (err) => console.error("Error fetching today's leaves:", err)
        });

        // 2. Fetch Pending Leaves count for the manager
        const managerId = this.tokenStorage.getUser();
        if (managerId) {
            this.leaveRequestService.countPendingRequests(managerId as number).subscribe({
                next: (count) => {
                    this.pendingLeaves = count;
                }
            });
        }

        // 3. Fetch Tasks for Team
        this.teamService.getTeamTasksDetails(team.id).subscribe({
            next: (tasks: any[]) => {
                this.processTaskData(tasks);
                this.calculateWorkload(tasks);
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            }
        });
    }

    calculateWorkload(tasks: any[]) {
        const workloadMap = new Map();

        tasks.forEach(task => {
            if (task.memberNames) {
                task.memberNames.forEach((name: string) => {
                    if (!workloadMap.has(name)) {
                        workloadMap.set(name, {
                            name: name,
                            taskCount: 0,
                            projects: new Set(),
                            completedTasks: 0
                        });
                    }
                    const stats = workloadMap.get(name);
                    stats.taskCount++;
                    if (task.projectName) stats.projects.add(task.projectName);
                    const status = task.status?.toUpperCase();
                    if (status === 'RESOLVED' || status === 'DONE') {
                        stats.completedTasks++;
                    }
                });
            }
        });

        this.memberWorkload = Array.from(workloadMap.values()).map(stats => ({
            ...stats,
            projects: Array.from(stats.projects),
            progress: stats.taskCount > 0 ? Math.round((stats.completedTasks / stats.taskCount) * 100) : 0
        }));

        this.memberWorkload.sort((a, b) => b.taskCount - a.taskCount);
    }

    processTaskData(tasks: any[]) {
        const today = new Date();

        // Check if tasks are TaskDetailsDTO or Tache entities
        this.tasksOverdue = tasks.filter(t => {
            const status = t.status?.toUpperCase();
            const dueDate = t.dateFin ? new Date(t.dateFin) : null;
            return status !== 'RESOLVED' && status !== 'DONE' && dueDate && dueDate < today;
        });

        this.urgentTasks = tasks.filter(t => {
            const priority = t.priority?.toUpperCase();
            const status = t.status?.toUpperCase();
            return priority === 'HIGH' && (status === 'OPEN' || status === 'OPEN_TASK');
        });

        if (tasks.length > 0) {
            const totalProgress = tasks.reduce((acc, t) => acc + (t.progress || (t.status === 'DONE' || t.status === 'RESOLVED' ? 100 : 0)), 0);
            this.avgProgress = Math.round(totalProgress / tasks.length);
        } else {
            this.avgProgress = 0;
        }

        this.calculateVelocity(tasks);
    }

    calculateVelocity(tasks: any[]) {
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - (today.getDay() || 7) + 1); // Monday
        startOfWeek.setHours(0, 0, 0, 0);

        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
        const counts = [0, 0, 0, 0, 0];

        tasks.forEach(t => {
            const status = t.status?.toUpperCase();
            if (status === 'DONE' || status === 'RESOLVED') {
                // In backend, Tache has updatedAt. TaskDetailsDTO might also have it.
                const completedDate = t.updatedAt ? new Date(t.updatedAt) : null;
                if (completedDate && completedDate >= startOfWeek) {
                    let dayIndex = completedDate.getDay() - 1; // 0=Mon, 1=Tue...
                    if (dayIndex >= 0 && dayIndex < 5) {
                        counts[dayIndex]++;
                    }
                }
            }
        });

        const maxCount = Math.max(...counts, 1);
        this.velocityData = days.map((day, i) => ({
            day: day,
            count: counts[i],
            height: `${Math.round((counts[i] / (maxCount > 5 ? maxCount : 5)) * 100)}%`
        }));
    }
}
