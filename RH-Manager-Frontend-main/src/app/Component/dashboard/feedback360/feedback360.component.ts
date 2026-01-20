import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSliderModule } from '@angular/material/slider';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { NgxEchartsDirective, provideEcharts } from 'ngx-echarts';
import { EChartsOption } from 'echarts';
import { Feedback360Service } from '../../../Services/feedback360.service';
import { TokenStorageService } from '../../../Services/token.service';
import { UserService } from '../../../Services/user.service';
import { Feedback360, FeedbackResponse, FeedbackStatus, RespondentType, AggregatedResults } from '../../../Models/feedback360.model';

@Component({
    selector: 'app-feedback360',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatTabsModule,
        MatCardModule,
        MatButtonModule,
        MatIconModule,
        MatInputModule,
        MatFormFieldModule,
        MatSelectModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatSnackBarModule,
        MatChipsModule,
        MatProgressSpinnerModule,
        MatSliderModule,
        MatCheckboxModule,
        NgxEchartsDirective
    ],
    providers: [provideEcharts()],
    templateUrl: './feedback360.component.html',
    styleUrl: './feedback360.component.css'
})
export class Feedback360Component implements OnInit {

    userId: number = 0;
    userRole: string = '';
    myFeedbackCycles: Feedback360[] = [];
    pendingRequests: Feedback360[] = [];
    newCycle: any = {
        targetUserId: null,
        reviewCycle: '',
        dueDate: null,
        competencies: ['Leadership', 'Communication', 'Teamwork', 'Problem Solving', 'Technical Skills']
    };
    selectedFeedback: Feedback360 | null = null;
    response: any = {
        respondentType: RespondentType.PEER,
        ratings: {},
        strengths: '',
        improvements: '',
        isAnonymous: false
    };
    aggregatedResults: AggregatedResults = {};
    allUsers: any[] = [];
    loading = {
        cycles: false,
        pending: false,
        creating: false,
        submitting: false,
        results: false
    };
    radarChartOption: EChartsOption = {};

    FeedbackStatus = FeedbackStatus;
    RespondentType = RespondentType;
    Object = Object;
    Math = Math;

    // Filter and search
    searchQuery: string = '';
    statusFilter: string = 'ALL';
    filteredCycles: Feedback360[] = [];
    activeTab: string = 'my-cycles';
    showDemoData: boolean = false;

    constructor(
        private feedback360Service: Feedback360Service,
        private tokenService: TokenStorageService,
        private userService: UserService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.userId = Number(this.tokenService.getId());
        this.userRole = this.tokenService.getRole();
        this.loadAllData();
    }

    loadAllData(): void {
        this.loadMyFeedbackCycles();
        this.loadPendingRequests();
        this.loadAllUsers();
    }

    loadMyFeedbackCycles(): void {
        this.loading.cycles = true;
        this.feedback360Service.getAllForUser(this.userId).subscribe({
            next: (response) => {
                this.myFeedbackCycles = response.content || [];
                if (this.myFeedbackCycles.length === 0 && this.showDemoData) {
                    this.injectDemoCycles();
                }
                this.filteredCycles = this.myFeedbackCycles;
                this.loading.cycles = false;
                this.applyFilters();
            },
            error: () => {
                this.snackBar.open('Error loading feedback cycles', '❌', { duration: 3000 });
                this.loading.cycles = false;
            }
        });
    }

    loadPendingRequests(): void {
        this.loading.pending = true;
        this.feedback360Service.getPendingFeedbackForUser(this.userId).subscribe({
            next: (requests) => {
                this.pendingRequests = requests;
                this.loading.pending = false;
            },
            error: () => {
                this.snackBar.open('Error loading pending requests', '❌', { duration: 3000 });
                this.loading.pending = false;
            }
        });
    }

    loadAllUsers(): void {
        this.userService.getAll().subscribe({
            next: (users: any[]) => {
                this.allUsers = users.filter(u => u.id !== this.userId);
            },
            error: () => {
                console.error('Error loading users');
            }
        });
    }

    createFeedbackCycle(): void {
        if (!this.newCycle.targetUserId || !this.newCycle.reviewCycle || !this.newCycle.dueDate) {
            this.snackBar.open('Please fill all required fields', '⚠️', { duration: 3000 });
            return;
        }

        const targetUser = this.allUsers.find(u => u.id === this.newCycle.targetUserId);
        if (!targetUser) {
            this.snackBar.open('Invalid target user', '❌', { duration: 3000 });
            return;
        }

        this.loading.creating = true;
        const feedback: Feedback360 = {
            targetUser: {
                id: targetUser.id,
                nom: targetUser.nom,
                prenom: targetUser.prenom,
                email: targetUser.email
            },
            reviewCycle: this.newCycle.reviewCycle,
            status: FeedbackStatus.ACTIVE,
            dueDate: this.newCycle.dueDate.toISOString().split('T')[0],
            competencies: this.newCycle.competencies.join(','),
            createdBy: {
                id: this.userId,
                nom: '',
                prenom: ''
            }
        };

        this.feedback360Service.createFeedback360(feedback).subscribe({
            next: () => {
                this.snackBar.open('Feedback cycle created successfully!', '✅', { duration: 3000 });
                this.loading.creating = false;
                this.resetCreateForm();
                this.loadMyFeedbackCycles();
            },
            error: () => {
                this.snackBar.open('Error creating feedback cycle', '❌', { duration: 3000 });
                this.loading.creating = false;
            }
        });
    }

    submitFeedbackResponse(feedback: Feedback360): void {
        if (!this.response.ratings || Object.keys(this.response.ratings).length === 0) {
            this.snackBar.open('Please rate all competencies', '⚠️', { duration: 3000 });
            return;
        }

        this.loading.submitting = true;
        const feedbackResponse: FeedbackResponse = {
            feedback360: { id: feedback.id! },
            respondent: { id: this.userId, nom: '', prenom: '' },
            respondentType: this.response.respondentType,
            ratings: this.response.ratings,
            strengths: this.response.strengths,
            improvements: this.response.improvements,
            isAnonymous: this.response.isAnonymous
        };

        this.feedback360Service.submitResponse(feedbackResponse).subscribe({
            next: () => {
                this.snackBar.open('Feedback submitted successfully!', '✅', { duration: 3000 });
                this.loading.submitting = false;
                this.selectedFeedback = null;
                this.resetResponseForm();
                this.loadPendingRequests();
            },
            error: () => {
                this.snackBar.open('Error submitting feedback', '❌', { duration: 3000 });
                this.loading.submitting = false;
            }
        });
    }

    loadAggregatedResults(feedbackId: number): void {
        // Demo Mode Interception
        if (feedbackId === -1) {
            const demoResults: AggregatedResults = {
                'SELF': { 'Leadership': 4, 'Communication': 5, 'Teamwork': 3, 'Technical Skills': 4 },
                'PEER': { 'Leadership': 3.5, 'Communication': 4, 'Teamwork': 5, 'Technical Skills': 3 },
                'MANAGER': { 'Leadership': 3, 'Communication': 4.5, 'Teamwork': 4, 'Technical Skills': 5 }
            };
            this.aggregatedResults = demoResults;
            this.generateRadarChart(demoResults);
            // Ensure the modal opens by having data in aggregatedResults
            return;
        }

        this.loading.results = true;
        this.feedback360Service.getAggregatedResults(feedbackId).subscribe({
            next: (results) => {
                this.aggregatedResults = results;
                this.generateRadarChart(results);
                this.loading.results = false;
            },
            error: () => {
                this.snackBar.open('Error loading results', '❌', { duration: 3000 });
                this.loading.results = false;
            }
        });
    }

    generateRadarChart(results: AggregatedResults): void {
        const categories = new Set<string>();
        Object.values(results).forEach(catMap => {
            Object.keys(catMap).forEach(k => categories.add(k));
        });

        const indicator = Array.from(categories).length > 0
            ? Array.from(categories).map(name => ({ name, max: 5 }))
            : [{ name: 'N/A', max: 5 }];

        const seriesData = Object.entries(results).map(([type, catMap]) => {
            const values = indicator.map(ind => catMap[ind.name] || 0);
            return {
                value: values,
                name: type,
                areaStyle: { opacity: 0.1 }
            };
        });

        const isDark = document.body.classList.contains('dark');
        const textColor = isDark ? '#e2e8f0' : '#475569';
        const axisColor = isDark ? '#94a3b8' : '#64748b';
        const splitColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(148, 163, 184, 0.2)';

        this.radarChartOption = {
            title: { text: '' },
            tooltip: { trigger: 'item' },
            legend: {
                data: Object.keys(results),
                bottom: 0,
                textStyle: { color: textColor }
            },
            radar: {
                indicator: indicator,
                shape: 'polygon',
                splitNumber: 5,
                axisName: { color: axisColor },
                splitLine: { lineStyle: { color: splitColor } },
                splitArea: { show: false },
                axisLine: { lineStyle: { color: splitColor } }
            },
            series: [{
                name: '360° Assessment',
                type: 'radar',
                data: seriesData,
                symbol: 'circle',
                symbolSize: 6,
                lineStyle: { width: 2 }
            }],
            color: ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6']
        };
    }

    closeFeedbackCycle(feedback: Feedback360): void {
        if (!confirm('Are you sure you want to close this feedback cycle?')) {
            return;
        }

        this.feedback360Service.closeFeedback360(feedback.id!).subscribe({
            next: () => {
                this.snackBar.open('Feedback cycle closed', '✅', { duration: 3000 });
                this.loadMyFeedbackCycles();
            },
            error: () => {
                this.snackBar.open('Error closing feedback cycle', '❌', { duration: 3000 });
            }
        });
    }

    openFeedbackForm(feedback: Feedback360): void {
        this.selectedFeedback = feedback;
        this.response.ratings = {};
        const competencies = feedback.competencies.split(',');
        competencies.forEach(comp => {
            this.response.ratings[comp.trim()] = 3;
        });
    }

    resetCreateForm(): void {
        this.newCycle = {
            targetUserId: null,
            reviewCycle: '',
            dueDate: null,
            competencies: ['Leadership', 'Communication', 'Teamwork', 'Problem Solving', 'Technical Skills']
        };
    }

    resetResponseForm(): void {
        this.response = {
            respondentType: RespondentType.PEER,
            ratings: {},
            strengths: '',
            improvements: '',
            isAnonymous: false
        };
    }

    getStatusColor(status: string): string {
        switch (status) {
            case 'ACTIVE': return '#4caf50';
            case 'DRAFT': return '#ff9800';
            case 'COMPLETED': return '#2196f3';
            case 'CLOSED': return '#9e9e9e';
            case 'SELF': return '#3b82f6';
            case 'PEER': return '#f59e0b';
            case 'MANAGER': return '#ef4444';
            default: return '#64748b';
        }
    }

    get activeCyclesCount(): number {
        return this.myFeedbackCycles.filter(c => c.status === 'ACTIVE').length;
    }

    get pendingTasksCount(): number {
        return this.pendingRequests.length;
    }

    get completionRate(): number {
        if (this.myFeedbackCycles.length === 0) return 0;
        const total = this.myFeedbackCycles.length;
        const completed = this.myFeedbackCycles.filter(c => c.status === 'CLOSED').length;
        return (completed / total) * 100;
    }

    get culturalFitScore(): number {
        // Mock organizational score for demonstration
        return 4.2;
    }

    toggleDemo(): void {
        this.showDemoData = !this.showDemoData;
        this.loadAllData();
    }

    private injectDemoCycles(): void {
        const demo: Feedback360[] = [
            {
                id: -1,
                targetUser: { id: 0, nom: 'Doe', prenom: 'John', email: 'j.doe@simeg.com' },
                reviewCycle: 'Q4 Leadership Review',
                status: FeedbackStatus.ACTIVE,
                dueDate: '2026-03-31',
                competencies: 'Leadership,Communication,Teamwork,Technical Skills',
                createdBy: { id: 0, nom: 'Admin', prenom: 'Global' },
                responses: [
                    { feedback360: { id: -1 }, respondent: { id: 1, nom: 'Smith', prenom: 'Alice' }, respondentType: RespondentType.PEER, ratings: { 'Leadership': 4, 'Communication': 5, 'Teamwork': 4, 'Technical Skills': 3 }, isAnonymous: true },
                    { feedback360: { id: -1 }, respondent: { id: 2, nom: 'Brown', prenom: 'Charlie' }, respondentType: RespondentType.MANAGER, ratings: { 'Leadership': 3, 'Communication': 4, 'Teamwork': 5, 'Technical Skills': 4 }, isAnonymous: false }
                ]
            }
        ];
        this.myFeedbackCycles = [...demo, ...this.myFeedbackCycles];
    }

    canCreateCycle(): boolean {
        return this.userRole === 'ADMINISTRATEUR' || this.userRole === 'RH';
    }


    applyFilters(): void {
        let filtered = [...this.myFeedbackCycles];

        // Apply search filter
        if (this.searchQuery) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(cycle =>
                cycle.reviewCycle.toLowerCase().includes(query) ||
                `${cycle.targetUser.prenom} ${cycle.targetUser.nom}`.toLowerCase().includes(query)
            );
        }

        // Apply status filter
        if (this.statusFilter && this.statusFilter !== 'ALL') {
            filtered = filtered.filter(cycle => cycle.status === this.statusFilter);
        }

        this.filteredCycles = filtered;
    }

    getRatingStars(rating: number): string {
        return '★'.repeat(rating) + '☆'.repeat(5 - rating);
    }
}
