import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { TokenStorageService } from '../../../Services/token.service';
import { UserService } from '../../../Services/user.service';
import { Utilisateur } from '../../../Models/utilisateur';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { EquipeService } from '../../../Services/Projet/equipe.service';
import { ProjetService } from '../../../Services/Projet/projet.service';
import { HttpClient } from '@angular/common/http';
import { NgxEchartsDirective, provideEcharts } from 'ngx-echarts';
import { EChartsOption } from 'echarts';
import { PresenceService } from '../../../Services/presence.service';
import { SafeResourceUrl } from '@angular/platform-browser';

interface Tache {
    id: number;
    nom: string;
    description: string;
    status: string;
    priority: string;
    dateFin: Date;
    progress: number;
    membres: any[];
}

interface DashboardStats {
    totalEmployees: number;
    activeEmployees: number;
    totalProjects: number;
    totalTasks: number;
    pendingLeaves: number;
    completedTasks: number;
    activeProjects: number;
    teamCount: number;
    activeTeams: number;
    pendingEvaluations: number;
}

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule, DatePipe, RouterLink, MatIcon, MatProgressBarModule, NgxEchartsDirective],
    providers: [provideEcharts()],
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
    userData: Utilisateur = {
        email: "", id: 0, idUtilisateur: 0, login: "", nom: "", password: "", prenom: "", status: false, type: "", poste: ""
    };

    currentTime: string = '';
    currentDate: Date = new Date();

    // Dashboard stats
    stats: DashboardStats = {
        totalEmployees: 0,
        activeEmployees: 0,
        totalProjects: 0,
        totalTasks: 0,
        pendingLeaves: 0,
        completedTasks: 0,
        activeProjects: 0,
        teamCount: 0,
        activeTeams: 0,
        pendingEvaluations: 0
    };

    // Task board data
    todoTasks: Tache[] = [];
    inProgressTasks: Tache[] = [];
    doneTasks: Tache[] = [];
    allTasks: Tache[] = [];

    // Upcoming events/deadlines
    upcomingDeadlines: any[] = [];

    // Recent activities
    recentActivities: any[] = [];

    // Image profile variable
    imageProfile: SafeUrl | null = null;

    // --- BI Dashboard Properties ---
    powerBiUrl: SafeResourceUrl | null = null;
    showPowerBI: boolean = false;
    isBiFullscreen: boolean = false;
    engagementChartOption: EChartsOption = {};

    // BI Data
    engagementData: any[] = [];

    constructor(
        private tokenStorageService: TokenStorageService,
        private userService: UserService,
        private snackBar: MatSnackBar,
        private equipeService: EquipeService,
        private projetService: ProjetService,
        private http: HttpClient,
        private sanitizer: DomSanitizer,
        private presenceService: PresenceService
    ) { }

    ngOnInit(): void {
        this.loadUserData();
        this.updateTime();
        setInterval(() => this.updateTime(), 1000);
        this.loadUserTasks();
        this.loadDashboardStats();
        this.loadUpcomingDeadlines();
    }

    loadUserData(): void {
        const userId = this.tokenStorageService.getUser();
        this.userService.get(userId).subscribe({
            next: (res: Utilisateur) => {
                this.userData = res;
                this.getImage(userId as number);
                this.initBIDashboard();
            },
            error: (error) => {
                this.snackBar.open('Error loading user data', '❌', {
                    duration: 3000
                });
            }
        });
    }

    // Helper method to get initials
    getInitials(prenom: string | undefined, nom: string | undefined): string {
        const p = prenom ? prenom.charAt(0).toUpperCase() : '';
        const n = nom ? nom.charAt(0).toUpperCase() : '';
        return `${p}${n}`;
    }

    // Method to get user image
    getImage(userId: number) {
        this.userService.get(userId).subscribe({
            next: (userData: Utilisateur) => {
                if (userData.profileImage && (userData.profileImage.startsWith('http://') || userData.profileImage.startsWith('https://'))) {
                    this.imageProfile = this.sanitizer.bypassSecurityTrustUrl(userData.profileImage);
                } else {
                    this.imageProfile = null;
                }
            },
            error: () => {
                this.imageProfile = null;
            }
        });
    }

    // Helper method to download uploaded image file
    downloadImageFile(userId: number) {
        this.userService.getFile(userId).subscribe(
            (res: any) => {
                if (res && res.size > 0) {
                    let objectURL = URL.createObjectURL(res);
                    this.imageProfile = this.sanitizer.bypassSecurityTrustUrl(objectURL);
                } else {
                    this.imageProfile = null;
                }
            },
            () => {
                this.imageProfile = null;
            }
        );
    }

    loadDashboardStats(): void {
        // Load employees count and active (status: true) count directly from the database
        this.userService.getAll().subscribe({
            next: (users: any[]) => {
                this.stats.totalEmployees = users.length;
                this.stats.activeEmployees = users.filter((u: any) => u.status === true).length;

                // Also trigger engagement data update since it depends on the same user list
                this.loadEngagementData(users);
            },
            error: () => { }
        });

        // Load projects count
        this.projetService.getAll().subscribe({
            next: (projects: any[]) => {
                this.stats.totalProjects = projects.length;
                this.stats.activeProjects = projects.filter((p: any) => {
                    const status = p.status ? p.status.toUpperCase() : '';
                    return ['IN_PROGRESS', 'OPEN', 'ACTIVE', 'STARTED'].includes(status);
                }).length;
            },
            error: (err) => { console.error('Error loading projects stats:', err); }
        });

        // Load teams count
        this.equipeService.getAll().subscribe({
            next: (teams: any[]) => {
                this.stats.teamCount = teams.length;
                this.stats.activeTeams = teams.filter(t =>
                    (t.status || '').toUpperCase() === 'ACTIVE'
                ).length;
            },
            error: () => { }
        });
    }

    loadUserTasks(): void {
        const userId = this.tokenStorageService.getUser() as number;
        this.equipeService.getTasksByRole(userId).subscribe({
            next: (tasks: any[]) => {
                // Filter to show tasks where the user is a member OR a participant
                const myTasks = tasks.filter(t => {
                    const asMember = t.membres && t.membres.some((m: any) => m.id == userId);
                    const asParticipant = t.participants && t.participants.some((p: any) => p.id == userId);
                    return asMember || asParticipant;
                });

                this.allTasks = myTasks;
                this.distributeTasks(myTasks);
                this.calculateTaskStats(myTasks);
            },
            error: (error) => {
                console.error('Error loading tasks:', error);
            }
        });
    }

    calculateTaskStats(tasks: any[]): void {
        this.stats.totalTasks = tasks.length;
        this.stats.completedTasks = tasks.filter(t =>
            t.status?.toUpperCase() === 'RESOLVED'
        ).length;
    }

    loadUpcomingDeadlines(): void {
        const userId = this.tokenStorageService.getUser() as number;
        this.equipeService.getTasksByRole(userId).subscribe({
            next: (tasks: any[]) => {
                const today = new Date();
                today.setHours(0, 0, 0, 0); // Reset time to start of day
                const nextWeek = new Date(today);
                nextWeek.setDate(today.getDate() + 7); // Add 7 days

                // Filter to my tasks (member or participant)
                const myTasks = tasks.filter(t => {
                    const asMember = t.membres && t.membres.some((m: any) => m.id == userId);
                    const asParticipant = t.participants && t.participants.some((p: any) => p.id == userId);
                    return asMember || asParticipant;
                });

                this.upcomingDeadlines = myTasks
                    .filter(t => {
                        if (!t.dateFin) return false;
                        const dueDate = new Date(t.dateFin);
                        dueDate.setHours(0, 0, 0, 0); // Reset time for comparison
                        const status = (t.status || '').toUpperCase().replace(/ /g, '_');
                        return dueDate >= today && dueDate <= nextWeek &&
                            status !== 'RESOLVED' && status !== 'REJECTED';
                    })
                    .sort((a, b) => new Date(a.dateFin).getTime() - new Date(b.dateFin).getTime())
                    .slice(0, 5);
            },
            error: () => { }
        });
    }

    distributeTasks(tasks: Tache[]): void {
        const normalize = (s: string) => (s || '').toUpperCase().replace(/ /g, '_');

        this.todoTasks = tasks.filter(t => {
            const status = normalize(t.status);
            return status === 'OPEN' || status === 'OPEN_TASK' || status === 'TODO';
        }).slice(0, 3);

        this.inProgressTasks = tasks.filter(t => {
            const status = normalize(t.status);
            return status === 'IN_PROGRESS' || status === 'INPROGRESS';
        }).slice(0, 3);

        this.doneTasks = tasks.filter(t => {
            const status = normalize(t.status);
            return status === 'RESOLVED';
        }).slice(0, 3);
    }

    updateTime(): void {
        const now = new Date();
        this.currentDate = now;
        this.currentTime = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    getGreeting(): string {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    }

    getRoleDisplayName(): string {
        const roleMap: { [key: string]: string } = {
            'ADMINISTRATEUR': 'Administrator',
            'FINANCIAL': 'Financial Officer',
            'RH': 'Human Resources',
            'MANAGER': 'Manager',
            'DIRECTOR': 'Director',
            'EMPLOYE': 'Employee'
        };
        return roleMap[this.userData.type || ''] || this.userData.type || 'Unknown';
    }

    getDaysUntil(date: Date): number {
        const today = new Date();
        const dueDate = new Date(date);
        const diffTime = dueDate.getTime() - today.getTime();
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }

    getTaskProgress(): number {
        if (this.stats.totalTasks === 0) return 0;
        return Math.round((this.stats.completedTasks / this.stats.totalTasks) * 100);
    }

    canManage(): boolean {
        const role = (this.userData.type || '').toUpperCase();
        return ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'MANAGER', 'ADMIN'].includes(role);
    }

    isEmployee(): boolean {
        return this.userData.type === 'EMPLOYE';
    }

    canCreateProject(): boolean {
        // Assume employees cannot create projects, only manage
        return !this.isEmployee();
    }

    // --- BI Dashboard Methods ---
    initBIDashboard(): void {
        // Initialize Power BI URL with parameters to hide filters and navigation
        const rawUrl = 'https://app.powerbi.com/reportEmbed?reportId=11f93add-dff3-4712-bacd-719ab6745ae7&autoAuth=true&ctid=4a78f2c0-297f-426d-b09f-5986924d38e7&actionBarEnabled=false&filterPaneEnabled=false&navContentPaneEnabled=false&pageName=SIMEG%20%7C%20Home';
        this.powerBiUrl = this.sanitizer.bypassSecurityTrustResourceUrl(rawUrl);

        // Load BI Data
        this.loadEngagementData();
    }

    togglePowerBI(): void {
        this.showPowerBI = !this.showPowerBI;
        if (!this.showPowerBI) this.isBiFullscreen = false;
    }

    toggleBiFullscreen(): void {
        this.isBiFullscreen = !this.isBiFullscreen;
    }


    loadEngagementData(users?: any[]): void {
        if (users) {
            this.processEngagementData(users);
        } else {
            this.userService.getAll().subscribe({
                next: (res: any[]) => this.processEngagementData(res),
                error: () => { }
            });
        }
    }

    private processEngagementData(users: any[]): void {
        // Use REAL database data (isOnline and status fields)
        const online = users.filter(u => u.isOnline === true).length;
        const activeTotal = users.filter(u => u.status === true).length;
        const away = Math.max(0, activeTotal - online);
        const offline = Math.max(0, users.length - activeTotal);

        this.engagementChartOption = {
            xAxis: {
                type: 'category',
                data: ['Online', 'Away', 'Offline'],
                axisLine: { show: false },
                axisTick: { show: false }
            },
            yAxis: {
                type: 'value',
                splitLine: { lineStyle: { type: 'dashed' } }
            },
            tooltip: { trigger: 'axis' },
            series: [
                {
                    data: [
                        { value: online, itemStyle: { color: '#10b981' } },
                        { value: away, itemStyle: { color: '#f59e0b' } },
                        { value: offline, itemStyle: { color: '#64748b' } }
                    ],
                    type: 'bar',
                    barWidth: '40%',
                    showBackground: true,
                    backgroundStyle: { color: 'rgba(180, 180, 180, 0.1)', borderRadius: 8 },
                    itemStyle: { borderRadius: [8, 8, 0, 0] }
                }
            ]
        };
    }
}
