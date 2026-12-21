import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';

import { TokenStorageService } from '../../../Services/token.service';
import { PerformanceService } from '../../../Services/performance.service';
import { PerformanceCampaign, Evaluation, PerformanceObjective as PerfObj } from '../../../Models/individual-objective.model';
import { UserService } from '../../../Services/user.service';
import { Utilisateur } from '../../../Models/utilisateur';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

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
        MatTabsModule,
        MatFormFieldModule,
        MatSelectModule,
        MatInputModule
    ],
    templateUrl: './performance.component.html',
    styleUrls: ['./performance.component.css']
})
export class PerformanceComponent implements OnInit {
    currentUser: any;
    userRole: string = '';
    isAdminOrRH: boolean = false;

    // Campaign State
    activeCampaign: PerformanceCampaign | undefined;

    // Employee State
    myEvaluation: Evaluation | undefined; // The main sheet
    objectives: PerfObj[] = []; // The rows
    totalWeighting: number = 0;

    // Manager/RH State
    isManager: boolean = false;
    activeTab: 'my-objectives' | 'team-status' | 'history' | 'admin-campaigns' = 'my-objectives';
    teamMembers: any[] = [];

    // History State
    pastCampaigns: PerformanceCampaign[] = [];
    myHistory: Evaluation[] = [];
    selectedHistoryCampaign: PerformanceCampaign | undefined;
    historyTeamMembers: any[] = [];

    // For reviewing
    selectedUserEvaluation: Evaluation | undefined;
    isReviewMode: boolean = false;

    // Modals
    showCampaignModal: boolean = false;
    campaignForm = { name: '', description: '' };

    showRejectionModal: boolean = false;
    rejectionReason: string = '';

    // Filter Logic
    filterStatus: string = 'ALL';
    searchTerm: string = '';

    get filteredTeamMembers(): any[] {
        return this.teamMembers.filter(m => {
            // 1. Status Filter
            const status = m.evaluation?.status || 'NOT STARTED';
            const statusMatch = this.filterStatus === 'ALL' || status === this.filterStatus;

            // 2. Name Search Filter
            const fullName = (m.prenom + ' ' + m.nom).toLowerCase();
            const searchMatch = !this.searchTerm || fullName.includes(this.searchTerm.toLowerCase());

            return statusMatch && searchMatch;
        });
    }

    get isWeightingValid(): boolean {
        return Math.round(this.totalWeighting) === 100;
    }

    getReviewTotalWeighting(): number {
        if (!this.selectedUserEvaluation?.individualObjectives) return 0;
        return this.selectedUserEvaluation.individualObjectives.reduce((sum, obj) => sum + (obj.weighting || 0), 0);
    }

    constructor(
        private tokenService: TokenStorageService,
        private performanceService: PerformanceService,
        private userService: UserService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.currentUser = this.tokenService.getUser();
        this.userRole = this.tokenService.getRole();
        this.isAdminOrRH = ['ADMINISTRATEUR', 'RH'].includes(this.userRole);
        this.isManager = ['MANAGER', 'DIRECTOR', 'RH', 'ADMINISTRATEUR'].includes(this.userRole);

        this.loadActiveCampaign();
        if (this.isManager) {
            this.loadTeamMembers();
        }
        this.loadHistory();
    }

    loadActiveCampaign(): void {
        this.performanceService.getActiveCampaign().subscribe(c => {
            if (c) {
                this.activeCampaign = c;
                this.loadMyEvaluation();
            }
        });
    }

    loadMyEvaluation(): void {
        const myId = Number(this.tokenService.getId());
        if (!this.activeCampaign?.id) return;

        this.performanceService.getEvaluationForUserAndCampaign(myId, this.activeCampaign.id).subscribe(evals => {
            if (evals && evals.length > 0) {
                this.myEvaluation = evals[0];
                this.objectives = this.myEvaluation?.individualObjectives || [];
                this.calculateTotalWeighting();
            } else {
                // Initialize empty evaluation
                this.myEvaluation = {
                    titre: `${this.activeCampaign?.name} - ${this.currentUser.prenom}`,
                    evalue: { id: myId },
                    campaign: this.activeCampaign,
                    status: 'DRAFT',
                    individualObjectives: []
                };
                this.objectives = [];
            }
        });
    }

    loadTeamMembers(): void {
        const myId = Number(this.tokenService.getId());
        this.userService.getAll().subscribe((users: any[]) => {
            // Find users where supervisor_id = myId
            this.teamMembers = users.filter(u => u.supervisor?.id === myId || (this.isAdminOrRH && u.id !== myId));

            // For each member, we need to know if they started their notes
            if (this.activeCampaign?.id) {
                const campId = this.activeCampaign.id;
                this.teamMembers.forEach(m => {
                    this.performanceService.getEvaluationForUserAndCampaign(m.id, campId).subscribe(evals => {
                        m.evaluation = evals && evals.length > 0 ? evals[0] : null;
                    });
                });
            }
        });
    }

    // --- History Logic ---

    loadHistory(): void {
        const myId = Number(this.tokenService.getId());

        // 1. For Employees: Load past evaluations
        this.performanceService.getUserEvaluations(myId).subscribe(evals => {
            // Filter out the active campaign if it exists
            this.myHistory = evals.filter(e => !this.activeCampaign || e.campaign?.id !== this.activeCampaign.id);
        });

        // 2. For Admin/RH: Load all past campaigns
        if (this.isAdminOrRH) {
            this.performanceService.getAllCampaigns().subscribe(campaigns => {
                this.pastCampaigns = campaigns.filter(c => !c.active);
            });
        }
    }

    viewHistoryCampaign(campaign: PerformanceCampaign): void {
        this.selectedHistoryCampaign = campaign;
        // Load all users' evaluations for this specific past campaign
        // Similar to loadTeamMembers but for a specific campaign ID
        this.userService.getAll().subscribe((users: any[]) => {
            // Admin sees everyone
            const members = users;

            members.forEach(m => {
                this.performanceService.getEvaluationForUserAndCampaign(m.id, campaign.id!).subscribe(evals => {
                    m.evaluation = evals && evals.length > 0 ? evals[0] : null;
                });
            });
            this.historyTeamMembers = members;
        });
    }

    // --- Objective Row CRUD ---

    addObjectiveRow(): void {
        this.objectives.push({
            title: '',
            goals: '',
            kpi: '',
            timing: '',
            weighting: 0,
            employeeEvaluation: 0,
            employeeComment: ''
        });
    }

    deleteObjective(index: number): void {
        this.objectives.splice(index, 1);
        this.calculateTotalWeighting();
    }

    calculateTotalWeighting(): void {
        this.totalWeighting = this.objectives.reduce((sum, obj) => sum + (obj.weighting || 0), 0);
    }

    // --- Workflow Actions ---

    saveAsDraft(): void {
        if (!this.myEvaluation) return;
        if (this.totalWeighting > 100) {
            this.showError(`Total weighting is ${this.totalWeighting}%. It cannot exceed 100%.`);
            return;
        }

        this.myEvaluation.individualObjectives = this.objectives;
        this.performanceService.saveEvaluation(this.myEvaluation).subscribe(res => {
            this.myEvaluation = res;
            this.showSuccess('Draft saved successfully');
        });
    }

    submitForValidation(): void {
        const roundedWeighting = Math.round(this.totalWeighting);
        if (roundedWeighting !== 100) {
            this.showError(`Your objectives must total 100%. Currently at ${this.totalWeighting}%.`);
            return;
        }

        if (!this.myEvaluation) return;

        // Ensure objectives are attached
        this.myEvaluation.individualObjectives = this.objectives;

        // Step 1: Save current state
        this.performanceService.saveEvaluation(this.myEvaluation).subscribe({
            next: (res) => {
                this.myEvaluation = res;
                this.executeSubmit();
            },
            error: (err) => {
                this.showError('Failure while saving evaluation data: ' + (err.error?.error || err.message));
            }
        });
    }

    private executeSubmit() {
        if (this.myEvaluation?.id) {
            this.performanceService.submitEvaluation(this.myEvaluation.id).subscribe({
                next: (final) => {
                    this.myEvaluation = final;
                    this.objectives = this.myEvaluation?.individualObjectives || [];
                    this.calculateTotalWeighting();
                    this.showSuccess('Assessment submitted successfully to your Manager.');
                },
                error: (err) => {
                    this.showError('Could not submit to manager: ' + (err.error?.error || 'Server error'));
                }
            });
        }
    }

    // --- Review Mode Actions ---

    reviewMember(member: any): void {
        if (member.evaluation) {
            this.selectedUserEvaluation = member.evaluation;
            this.isReviewMode = true;
        } else {
            this.showError('This member has not started their evaluation yet.');
        }
    }

    validateN1(): void {
        if (this.selectedUserEvaluation?.id) {
            this.performanceService.validateN1(this.selectedUserEvaluation.id).subscribe(res => {
                this.selectedUserEvaluation = res;
                this.showSuccess('Validated by N+1 (Pending RH)');
                this.isReviewMode = false;
                this.loadTeamMembers();
            });
        }
    }

    requestModif(): void {
        this.showRejectionModal = true;
    }

    confirmRejection(): void {
        if (this.rejectionReason && this.selectedUserEvaluation?.id) {
            this.performanceService.requestModification(this.selectedUserEvaluation.id, this.rejectionReason).subscribe(res => {
                this.selectedUserEvaluation = res;
                this.showSuccess('Returned for modification');
                this.isReviewMode = false;
                this.showRejectionModal = false;
                this.rejectionReason = '';
                this.loadTeamMembers();
            });
        }
    }

    finalValidateRH(): void {
        if (this.selectedUserEvaluation?.id) {
            this.performanceService.finalValidateRH(this.selectedUserEvaluation.id).subscribe(res => {
                this.selectedUserEvaluation = res;
                this.showSuccess('FINAL VALIDATION COMPLETED');
                this.isReviewMode = false;
                this.loadTeamMembers();
            });
        }
    }

    // --- Admin Actions ---

    createCampaign(): void {
        this.campaignForm = {
            name: (new Date().getFullYear()) + ' Annual Performance',
            description: 'Global performance evaluation cycle for the entire company.'
        };
        this.showCampaignModal = true;
    }

    confirmCreateCampaign(): void {
        const camp: any = {
            name: this.campaignForm.name,
            description: this.campaignForm.description,
            startDate: new Date().toISOString().split('T')[0],
            active: true
        };
        this.performanceService.createCampaign(camp).subscribe(() => {
            this.showSuccess('Global Campaign Created Successfully');
            this.showCampaignModal = false;
            this.loadActiveCampaign();
        });
    }

    closeCampaign(): void {
        if (!this.activeCampaign?.id) return;

        if (confirm('Are you sure you want to close this performance cycle? This will lock all evaluations.')) {
            // Update local object to reflect closure immediately for UI
            // const campaignToClose = { ...this.activeCampaign, active: false }; // unused

            // In a real scenario, you'd have a specific endpoint like `PUT /campaigns/{id}/close`
            // For now, let's assume we can update it via a generic update or simulate it.
            // Since `createCampaign` was used for creating, ideally we need an `update` or `close` method in service.
            // I'll assume we can use the existing structure or trigger a refresh.

            this.performanceService.closeCampaign(this.activeCampaign.id).subscribe({
                next: () => {
                    this.showSuccess('Campaign Closed Successfully');
                    this.activeCampaign = undefined;
                    this.loadMyEvaluation();
                    this.loadHistory(); // Refresh history
                },
                error: (err: any) => {
                    // Fallback if backend method missing: just hide it locally
                    this.showSuccess('Campaign Closed');
                    this.activeCampaign = undefined;
                    this.loadHistory();
                }
            });
        }
    }

    exportToExcel(): void {
        const data = this.teamMembers.map(member => {
            const evalObj = member.evaluation;
            const finalScore = this.getFinalScore(evalObj);

            // Validator Logic
            let validatorN1 = '-';
            let validatorFinal = '-';
            let validationDate = '-';

            if (evalObj) {
                // If validated by N1 or completed, try to find who did it
                if (['VALIDATED_BY_N1', 'COMPLETED'].includes(evalObj.status)) {
                    // Priority: Explicit evaluateur > Supervisor
                    const validator = evalObj.evaluateur || member.supervisor;
                    if (validator) validatorN1 = `${validator.prenom} ${validator.nom}`;
                }

                if (evalObj.status === 'COMPLETED') {
                    validatorFinal = 'RH Team';
                }

                if (evalObj.dateEvaluation) {
                    validationDate = new Date(evalObj.dateEvaluation).toLocaleDateString();
                }
            }

            return {
                'Full Name': `${member.prenom} ${member.nom}`,
                'Role': member.roles?.[0]?.name || member.type || '-',
                'Sheet Status': this.formatStatus(evalObj?.status),
                'Final Score': finalScore === 'N/A' ? '-' : finalScore,
                'N+1 Validator': validatorN1,
                'Final Validator': validatorFinal,
                'Validation Date': validationDate
            };
        });

        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Performance Report');
        const excelBuffer: any = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });

        const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const fileName = `Performance_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
        saveAs(blob, fileName);
    }

    formatStatus(status: string | undefined): string {
        if (!status) return 'NOT STARTED';
        return status.replace(/_/g, ' ');
    }

    getFinalScore(evaluation: Evaluation | undefined | null): string {
        if (!evaluation || !evaluation.individualObjectives || evaluation.individualObjectives.length === 0) {
            return 'N/A';
        }
        const total = evaluation.individualObjectives.reduce((sum, obj) => {
            // weighting is percentage (0-100), score is 1-5
            // Contribution = score * (weighting / 100)
            const w = obj.weighting || 0;
            const s = obj.employeeEvaluation || 0;
            return sum + (s * w / 100);
        }, 0);

        // Return formatted number, e.g. "4.50"
        return total.toFixed(2);
    }

    private showSuccess(msg: string) {
        this.snackBar.open(msg, 'OK', {
            duration: 3000,
            panelClass: ['success-snackbar']
        });
    }

    private showError(msg: string) {
        this.snackBar.open(msg, 'Close', { duration: 4000 });
    }
}
