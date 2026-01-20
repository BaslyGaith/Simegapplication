import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { TokenStorageService } from '../../../Services/token.service';
import { UserService } from '../../../Services/user.service';
import { Utilisateur } from '../../../Models/utilisateur';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIcon } from '@angular/material/icon';
import { MatCard, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { EquipeService } from '../../../Services/Projet/equipe.service';
import { ProjetService } from '../../../Services/Projet/projet.service';
import { HttpClient } from '@angular/common/http';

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
    totalProjects: number;
    totalTasks: number;
    pendingLeaves: number;
    completedTasks: number;
    activeProjects: number;
    teamCount: number;
    pendingEvaluations: number;
}

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule, DatePipe, RouterLink, MatIcon, MatCard, MatCardHeader, MatCardTitle, MatCardContent, MatProgressBarModule],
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
        totalProjects: 0,
        totalTasks: 0,
        pendingLeaves: 0,
        completedTasks: 0,
        activeProjects: 0,
        teamCount: 0,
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

    constructor(
        private tokenStorageService: TokenStorageService,
        private userService: UserService,
        private snackBar: MatSnackBar,
        private equipeService: EquipeService,
        private projetService: ProjetService,
        private http: HttpClient,
        private sanitizer: DomSanitizer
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
        // Load employees count
        this.userService.getAll().subscribe({
            next: (users: any[]) => {
                this.stats.totalEmployees = users.length;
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
            t.status?.toUpperCase() === 'RESOLVED' ||
            t.status?.toUpperCase() === 'DONE'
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
                            status !== 'RESOLVED' && status !== 'DONE' && status !== 'REJECTED';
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
            return status === 'RESOLVED' || status === 'DONE';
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
        return ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'MANAGER'].includes(this.userData.type || '');
    }
}
