import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterModule } from '@angular/router';
import { UserService } from '../../../Services/user.service';
import { EvaluationService } from '../../../Services/evaluation.service';
import { Evaluation } from '../../../Models/evaluation';

@Component({
    selector: 'app-hr-management',
    standalone: true,
    imports: [CommonModule, FormsModule, MatIconModule, MatSnackBarModule, RouterModule],
    templateUrl: './hr-management.component.html',
    styleUrls: ['./hr-management.component.css']
})
export class HrManagementComponent implements OnInit {
    activeTab: 'leaves' | 'performance' = 'leaves';
    users: any[] = [];
    evaluations: Evaluation[] = [];
    searchText: string = '';
    isLoading: boolean = false;
    selectedEvaluation: Evaluation | null = null;
    showModal: boolean = false;

    constructor(
        private userService: UserService,
        private evaluationService: EvaluationService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.loadData();
    }

    refresh() {
        this.loadData();
        this.snackBar.open('Data refreshed!', 'Close', { duration: 2000 });
    }

    loadData() {
        this.isLoading = true;

        // Load Users
        this.userService.getAll().subscribe({
            next: (data: any[]) => {
                this.users = data;
                console.log('HR - Users:', this.users);
                this.isLoading = false;
            },
            error: (err: any) => {
                console.error('HR - Users Error:', err);
                this.isLoading = false;
            }
        });

        // Load Evaluations
        this.evaluationService.getAll().subscribe({
            next: (data: Evaluation[]) => {
                this.evaluations = data;
                console.log('HR - Evaluations:', this.evaluations);
            },
            error: (err: any) => console.error('HR - Evaluations Error:', err)
        });
    }

    filteredUsers() {
        if (!this.searchText) return this.users;
        return this.users.filter(u =>
            (u.nom + ' ' + u.prenom + ' ' + u.email).toLowerCase().includes(this.searchText.toLowerCase())
        );
    }

    filteredEvaluations() {
        // Show all for HR
        let list = this.evaluations;
        if (this.searchText) {
            list = list.filter(e =>
                (e.evalue?.nom + ' ' + e.evalue?.prenom + ' ' + e.titre).toLowerCase().includes(this.searchText.toLowerCase())
            );
        }
        return list.sort((a, b) => b.id - a.id);
    }

    viewDetails(evalItem: Evaluation) {
        this.selectedEvaluation = evalItem;
        this.showModal = true;
    }

    closeModal() {
        this.showModal = false;
        this.selectedEvaluation = null;
    }

    approveEvaluation(id: number) {
        this.evaluationService.hrValidate(id).subscribe({
            next: (updated) => {
                this.snackBar.open('Evaluation finalized by HR!', 'Close', { duration: 3000 });
                // Update local list
                const idx = this.evaluations.findIndex(e => e.id === id);
                if (idx !== -1) {
                    this.evaluations[idx] = updated;
                }
                if (this.selectedEvaluation?.id === id) this.selectedEvaluation = updated;
            },
            error: (err) => {
                this.snackBar.open('Error approving evaluation.', 'Close', { duration: 3000 });
                console.error(err);
            }
        });
    }

    rejectEvaluation(id: number) {
        const reason = prompt("Please provide a reason for rejection:");
        if (reason === null) return; // Cancelled

        this.evaluationService.hrReject(id, reason || "No reason provided").subscribe({
            next: (updated) => {
                this.snackBar.open('Evaluation rejected and employee notified.', 'Close', { duration: 3000 });
                // Update local list
                const idx = this.evaluations.findIndex(e => e.id === id);
                if (idx !== -1) {
                    this.evaluations[idx] = updated;
                }
                if (this.selectedEvaluation?.id === id) this.selectedEvaluation = updated;
            },
            error: (err) => {
                this.snackBar.open('Error rejecting evaluation.', 'Close', { duration: 3000 });
                console.error(err);
            }
        });
    }

    getPercentage(current: number, max: number): number {
        if (!current || !max) return 0;
        return Math.round((current / max) * 100);
    }

    getScoreColor(score: number): string {
        if (score >= 4) return '#10b981'; // Green
        if (score >= 3) return '#3b82f6'; // Blue
        if (score >= 2) return '#f59e0b'; // Amber
        return '#ef4444'; // Red
    }

    formatStatus(status: string): string {
        return status ? status.replace(/_/g, ' ') : '';
    }

    exportToCSV() {
        let csvContent = "";
        let fileName = "";

        if (this.activeTab === 'leaves') {
            const data = this.filteredUsers();
            fileName = `SIMEG_Leave_Balances_${new Date().toISOString().split('T')[0]}.csv`;
            csvContent = "Employee Name,Email,Department,Annual Balance,Sick Balance,Status\n";
            data.forEach(u => {
                csvContent += `"${u.prenom} ${u.nom}","${u.email}","${u.departement || ''}",${u.annualLeaveBalance},${u.sickLeaveBalance},${u.status ? 'Active' : 'Inactive'}\n`;
            });
        } else {
            const data = this.filteredEvaluations();
            fileName = `SIMEG_Performance_Reviews_${new Date().toISOString().split('T')[0]}.csv`;
            csvContent = "Employee Name,Review Title,Date,Score,Evaluator,Status\n";
            data.forEach(e => {
                const date = new Date(e.dateEvaluation).toLocaleDateString();
                csvContent += `"${e.evalue?.prenom} ${e.evalue?.nom}","${e.titre}","${date}",${e.scoreGlobal},"${e.evaluateur?.prenom} ${e.evaluateur?.nom || ''}","${this.formatStatus(e.status)}"\n`;
            });
        }

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.snackBar.open('Report exported successfully!', 'Close', { duration: 3000 });
    }
}
