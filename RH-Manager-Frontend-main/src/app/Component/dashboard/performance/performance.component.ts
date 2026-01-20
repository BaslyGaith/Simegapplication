import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';

import { TokenStorageService } from '../../../Services/token.service';
import { PerformanceService } from '../../../Services/performance.service';
import { IndividualObjective, PerformanceCampaign } from '../../../Models/individual-objective.model';
import { UserService } from '../../../Services/user.service';
import { Utilisateur } from '../../../Models/utilisateur';

@Component({
    selector: 'app-performance',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatIconModule,
        MatButtonModule,
        MatSnackBarModule,
        MatTooltipModule,
        MatTabsModule
    ],
    templateUrl: './performance.component.html',
    styleUrls: ['./performance.component.css']
})
export class PerformanceComponent implements OnInit, OnDestroy {
    currentUser: any;
    userRole: string = '';

    // Campaign State
    activeCampaign: PerformanceCampaign | undefined;
    isCampaignLoading: boolean = false;

    // Objectives State
    objectives: IndividualObjective[] = [];
    newObjective: IndividualObjective = new IndividualObjective();
    totalWeighting: number = 0;

    // UI State
    isManager: boolean = false;
    activeTab: 'my-objectives' | 'team-status' = 'my-objectives';
    teamMembers: Utilisateur[] = [];
    teamObjectives: Map<number, IndividualObjective[]> = new Map();

    // Auto-save
    autoSaveTimer: any;
    remainingTime: number = 60 * 60; // 60 minutes in seconds

    constructor(
        private tokenService: TokenStorageService,
        private performanceService: PerformanceService,
        private userService: UserService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.currentUser = this.tokenService.getUser();
        this.userRole = this.tokenService.getRole();

        // Use ID from token
        const myId = Number(this.tokenService.getId());

        // 1. Check if I have subordinates (Can I create campaigns for my team?)
        // Note: We use the service's mock hierarchy check instead of just role
        this.isManager = this.performanceService.hasSubordinates(myId) || ['MANAGER', 'DIRECTOR', 'RH', 'ADMINISTRATEUR'].includes(this.userRole);

        // 2. Load the campaign relevant to ME as an employee (Created by MY N+1)
        this.loadMyEvaluationCampaign(myId);

        // 3. If I am a manager, load the campaign I created for MY TEAM
        if (this.isManager) {
            this.loadTeamCampaign(myId);
            this.loadTeamMembers();
        }

        this.startAutoSaveTimer();
    }

    ngOnDestroy(): void {
        if (this.autoSaveTimer) {
            clearInterval(this.autoSaveTimer);
        }
    }

    // This loads the campaign created by MY MANAGER (N+1) so I can enter MY objectives
    loadMyEvaluationCampaign(myId: number): void {
        this.isCampaignLoading = true;
        this.performanceService.getMyEvaluationCampaign(myId).subscribe(campaign => {
            this.activeCampaign = campaign;
            if (this.activeCampaign) {
                this.loadMyObjectives(myId);
            }
            this.isCampaignLoading = false;
        });
    }

    // New: Campaign I created for my team
    teamCampaign: PerformanceCampaign | undefined;

    loadTeamCampaign(myId: number): void {
        this.performanceService.getMyTeamCampaign(myId).subscribe(c => {
            this.teamCampaign = c;
        });
    }

    loadMyObjectives(myId: number): void {
        this.performanceService.getObjectivesForUser(myId).subscribe(objs => {
            this.objectives = objs;
            this.calculateTotalWeighting();
        });
    }

    loadTeamMembers(): void {
        const myId = Number(this.tokenService.getId());
        const directSubordinateIds = this.performanceService.getDirectReports(myId);

        this.userService.getAll().subscribe((users: any[]) => {
            this.teamMembers = users.filter((u: any) => directSubordinateIds.includes(u.id));
        });
    }

    // --- Objective Management ---

    addObjectiveRow(): void {
        if (this.totalWeighting >= 100) {
            this.showError('Total weighting cannot exceed 100%');
            return;
        }

        const newObj = new IndividualObjective();
        newObj.status = 'Added';
        this.objectives.push(newObj);
    }

    deleteObjective(index: number): void {
        const obj = this.objectives[index];
        if (obj.id) {
            this.performanceService.deleteObjective(obj.id).subscribe(() => {
                this.objectives.splice(index, 1);
                this.calculateTotalWeighting();
            });
        } else {
            this.objectives.splice(index, 1);
            this.calculateTotalWeighting();
        }
    }

    calculateTotalWeighting(): void {
        this.totalWeighting = this.objectives.reduce((sum, obj) => sum + (obj.weighting || 0), 0);
    }

    saveDraft(): void {
        if (!this.activeCampaign) return;

        // Save all objectives
        this.objectives.forEach(obj => {
            this.performanceService.saveObjective(obj).subscribe();
        });

        this.showSuccess('Objectives saved as draft');
    }

    submitObjectives(): void {
        if (this.totalWeighting !== 100) {
            this.showError('Total weighting must equal exactly 100% before submission.');
            return;
        }

        // Logic to "submit" (could change status or lock edits)
        this.saveDraft();
        this.showSuccess('Objectives submitted successfully');
    }

    // --- Manager Actions ---

    createCampaign(): void {
        const myId = Number(this.tokenService.getId());

        const newCampaign: PerformanceCampaign = {
            name: '2025 Annual Performance Review',
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date().toISOString().split('T')[0],
            status: 'ACTIVE',
            description: 'Generated Campaign'
        };

        this.performanceService.createCampaign(myId, newCampaign).subscribe(c => {
            this.teamCampaign = c;
            this.showSuccess('Campaign created for your team!');
        });
    }

    validateObjective(obj: IndividualObjective): void {
        if (!obj.id) return;
        this.performanceService.validateObjective(obj.id).subscribe(() => {
            obj.status = 'Validated';
            this.showSuccess('Objective Validated');
        });
    }

    remodifyObjective(obj: IndividualObjective): void {
        if (!obj.id) return;
        this.performanceService.remodifyObjective(obj.id).subscribe(() => {
            obj.status = 'Remodified';
            this.showSuccess('Objective returned for modification');
        });
    }

    // --- Helpers ---

    private startAutoSaveTimer(): void {
        this.autoSaveTimer = setInterval(() => {
            this.remainingTime--;
            if (this.remainingTime % 300 === 0) { // Every 5 minutes
                this.saveDraft();
                this.showSuccess('Auto-saved successfully');
            }
        }, 1000);
    }

    startEditing(obj: IndividualObjective) {
        // Logic to enable editing if needed, currently utilizing 2-way binding for row edits
    }

    private showSuccess(msg: string) {
        this.snackBar.open(msg, 'OK', { duration: 3000, panelClass: ['success-snackbar'] });
    }

    private showError(msg: string) {
        this.snackBar.open(msg, 'Close', { duration: 4000, panelClass: ['error-snackbar'] });
    }
}
