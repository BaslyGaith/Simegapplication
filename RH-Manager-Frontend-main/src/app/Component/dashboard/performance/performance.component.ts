import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';

import { EvaluationService } from '../../../Services/evaluation.service';
import { ObjectifService } from '../../../Services/objectif.service';
import { TokenStorageService } from '../../../Services/token.service';
import { Evaluation } from '../../../Models/evaluation';
import { Objectif } from '../../../Models/objectif';

@Component({
    selector: 'app-performance',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        MatIconModule,
        MatButtonModule,
        MatCardModule,
        MatProgressBarModule,
        MatDialogModule,
        MatSnackBarModule,
        MatTabsModule
    ],
    templateUrl: './performance.component.html',
    styleUrls: ['./performance.component.css']
})
export class PerformanceComponent implements OnInit {
    evaluations: Evaluation[] = [];
    objectifs: Objectif[] = [];
    myEvaluations: Evaluation[] = [];
    myObjectifs: Objectif[] = [];
    currentUserId: number = 0;
    userType: string = '';
    activeTab: string = 'overview';

    // Statistics
    totalEvaluations: number = 0;
    pendingEvaluations: number = 0;
    completedEvaluations: number = 0;
    totalObjectifs: number = 0;
    inProgressObjectifs: number = 0;
    completedObjectifs: number = 0;
    averageScore: number = 0;

    // Form data
    showEvaluationForm: boolean = false;
    showObjectifForm: boolean = false;
    newEvaluation: Evaluation = new Evaluation();
    newObjectif: Objectif = new Objectif();
    isEditMode: boolean = false;
    editingId: number = 0;

    constructor(
        private evaluationService: EvaluationService,
        private objectifService: ObjectifService,
        private tokenStorage: TokenStorageService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.currentUserId = this.tokenStorage.getId();
        this.userType = this.tokenStorage.getRole();
        this.loadData();
    }

    loadData(): void {
        // Load evaluations
        this.evaluationService.getAll().subscribe({
            next: (data) => {
                this.evaluations = data;
                this.myEvaluations = data.filter(e => e.evalue?.id === this.currentUserId);
                this.calculateEvaluationStats();
            },
            error: (err) => console.error('Error loading evaluations', err)
        });

        // Load objectives
        this.objectifService.getAll().subscribe({
            next: (data) => {
                this.objectifs = data;
                this.myObjectifs = data.filter(o => o.utilisateur?.id === this.currentUserId);
                this.calculateObjectifStats();
            },
            error: (err) => console.error('Error loading objectives', err)
        });
    }

    calculateEvaluationStats(): void {
        this.totalEvaluations = this.evaluations.length;
        this.pendingEvaluations = this.evaluations.filter(e => e.status === 'PENDING').length;
        this.completedEvaluations = this.evaluations.filter(e => e.status === 'COMPLETED').length;

        const completed = this.evaluations.filter(e => e.status === 'COMPLETED' && e.scoreGlobal);
        if (completed.length > 0) {
            this.averageScore = completed.reduce((sum, e) => sum + (e.scoreGlobal || 0), 0) / completed.length;
        }
    }

    calculateObjectifStats(): void {
        this.totalObjectifs = this.objectifs.length;
        this.inProgressObjectifs = this.objectifs.filter(o => o.status === 'IN_PROGRESS').length;
        this.completedObjectifs = this.objectifs.filter(o => o.status === 'COMPLETED').length;
    }

    setActiveTab(tab: string): void {
        this.activeTab = tab;
    }

    // Evaluation CRUD
    openEvaluationForm(evaluation?: Evaluation): void {
        if (evaluation) {
            this.isEditMode = true;
            this.editingId = evaluation.id;
            this.newEvaluation = { ...evaluation };
        } else {
            this.isEditMode = false;
            this.newEvaluation = new Evaluation();
        }
        this.showEvaluationForm = true;
    }

    closeEvaluationForm(): void {
        this.showEvaluationForm = false;
        this.newEvaluation = new Evaluation();
        this.isEditMode = false;
    }

    saveEvaluation(): void {
        if (this.isEditMode) {
            this.evaluationService.update(this.editingId, this.newEvaluation).subscribe({
                next: () => {
                    this.showSuccess('Evaluation updated successfully!');
                    this.loadData();
                    this.closeEvaluationForm();
                },
                error: () => this.showError('Error updating evaluation')
            });
        } else {
            this.evaluationService.create(this.newEvaluation).subscribe({
                next: () => {
                    this.showSuccess('Evaluation created successfully!');
                    this.loadData();
                    this.closeEvaluationForm();
                },
                error: () => this.showError('Error creating evaluation')
            });
        }
    }

    deleteEvaluation(id: number): void {
        if (confirm('Are you sure you want to delete this evaluation?')) {
            this.evaluationService.delete(id).subscribe({
                next: () => {
                    this.showSuccess('Evaluation deleted successfully!');
                    this.loadData();
                },
                error: () => this.showError('Error deleting evaluation')
            });
        }
    }

    submitEvaluation(id: number): void {
        this.evaluationService.submit(id).subscribe({
            next: () => {
                this.showSuccess('Evaluation submitted!');
                this.loadData();
            },
            error: () => this.showError('Error submitting evaluation')
        });
    }

    completeEvaluation(id: number): void {
        this.evaluationService.complete(id).subscribe({
            next: () => {
                this.showSuccess('Evaluation completed!');
                this.loadData();
            },
            error: () => this.showError('Error completing evaluation')
        });
    }

    // Objectif CRUD
    openObjectifForm(objectif?: Objectif): void {
        if (objectif) {
            this.isEditMode = true;
            this.editingId = objectif.id;
            this.newObjectif = { ...objectif };
        } else {
            this.isEditMode = false;
            this.newObjectif = new Objectif();
        }
        this.showObjectifForm = true;
    }

    closeObjectifForm(): void {
        this.showObjectifForm = false;
        this.newObjectif = new Objectif();
        this.isEditMode = false;
    }

    saveObjectif(): void {
        if (this.isEditMode) {
            this.objectifService.update(this.editingId, this.newObjectif).subscribe({
                next: () => {
                    this.showSuccess('Objective updated successfully!');
                    this.loadData();
                    this.closeObjectifForm();
                },
                error: () => this.showError('Error updating objective')
            });
        } else {
            this.objectifService.create(this.newObjectif).subscribe({
                next: () => {
                    this.showSuccess('Objective created successfully!');
                    this.loadData();
                    this.closeObjectifForm();
                },
                error: () => this.showError('Error creating objective')
            });
        }
    }

    deleteObjectif(id: number): void {
        if (confirm('Are you sure you want to delete this objective?')) {
            this.objectifService.delete(id).subscribe({
                next: () => {
                    this.showSuccess('Objective deleted successfully!');
                    this.loadData();
                },
                error: () => this.showError('Error deleting objective')
            });
        }
    }

    updateProgress(id: number, progress: number): void {
        this.objectifService.updateProgress(id, progress).subscribe({
            next: () => {
                this.showSuccess('Progress updated!');
                this.loadData();
            },
            error: () => this.showError('Error updating progress')
        });
    }

    // Utility methods
    getStatusClass(status: string): string {
        switch (status) {
            case 'COMPLETED': return 'status-completed';
            case 'IN_PROGRESS': return 'status-progress';
            case 'PENDING': return 'status-pending';
            case 'DRAFT': return 'status-draft';
            case 'NOT_STARTED': return 'status-not-started';
            case 'CANCELLED': return 'status-cancelled';
            default: return '';
        }
    }

    getPriorityClass(priority: string): string {
        switch (priority) {
            case 'HIGH': return 'priority-high';
            case 'MEDIUM': return 'priority-medium';
            case 'LOW': return 'priority-low';
            default: return '';
        }
    }

    getScoreColor(score: number): string {
        if (score >= 4) return '#4caf50';
        if (score >= 3) return '#ff9800';
        return '#f44336';
    }

    canManagePerformance(): boolean {
        return ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'MANAGER'].includes(this.userType);
    }

    private showSuccess(message: string): void {
        this.snackBar.open(message, 'Close', { duration: 3000, panelClass: ['success-snackbar'] });
    }

    private showError(message: string): void {
        this.snackBar.open(message, 'Close', { duration: 3000, panelClass: ['error-snackbar'] });
    }
}
