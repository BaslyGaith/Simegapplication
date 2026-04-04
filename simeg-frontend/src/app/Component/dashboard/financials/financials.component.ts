import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { ProjetService } from '../../../Services/Projet/projet.service';
import { TaskService } from '../../../Services/task.service';
import { TokenStorageService } from '../../../Services/token.service';
import { SelectionModel } from '@angular/cdk/collections';

import { Projet } from '../../../Models/projet';
import { Tache } from '../../../Models/tache';

import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
    selector: 'app-financials',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatFormFieldModule,
        MatSelectModule,
        MatInputModule,
        MatButtonModule,
        MatTableModule,
        MatIconModule,
        MatCheckboxModule,
        MatTooltipModule
    ],
    templateUrl: './financials.component.html',
    styleUrls: ['./financials.component.css']
})
export class FinancialsComponent implements OnInit {

    projects: Projet[] = [];
    filteredProjects: Projet[] = [];
    selectedProject: Projet | null = null;
    tasks: Tache[] = [];
    isLoading = false;
    userRole: string = '';
    userId: number = 0;

    displayedColumns: string[] = ['select', 'taskName', 'status', 'priority', 'pricingModel', 'billable', 'dailyRate', 'cost', 'actions'];
    selection = new SelectionModel<Tache>(true, []);

    constructor(
        private projetService: ProjetService,
        private taskService: TaskService,
        private tokenStorage: TokenStorageService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        const user = this.tokenStorage.getUser();
        this.userRole = this.tokenStorage.getRole() || '';
        this.userId = user ? Number(user) : 0;

        if (this.canAccess()) {
            this.loadProjects();
        }
    }

    canAccess(): boolean {
        return ['ADMINISTRATEUR', 'DIRECTOR', 'FINANCIAL', 'MANAGER'].includes(this.userRole);
    }

    hasGlobalAccess(): boolean {
        return ['ADMINISTRATEUR', 'FINANCIAL'].includes(this.userRole);
    }

    loadProjects() {
        this.projetService.getAll().subscribe({
            next: (res: Projet[]) => {
                this.projects = res;
                if (this.hasGlobalAccess()) {
                    this.filteredProjects = this.projects;
                } else {
                    this.filteredProjects = this.projects.filter((project: any) => {
                        if (!project.team) return false;
                        // Important: Check if chef or director ID matches current user ID
                        const chefId = project.team.chef?.id;
                        const directorId = project.team.director?.id;
                        return chefId === this.userId || directorId === this.userId;
                    });
                }
            },
            error: (err: any) => console.error('Error loading projects:', err)
        });
    }

    onProjectChange(project: any) {
        if (!project) {
            this.selectedProject = null;
            this.tasks = [];
            this.selection.clear();
            return;
        }
        this.selectedProject = project;
        if (project.id !== undefined) {
            this.loadTasks(project.id);
        }
    }

    loadTasks(projectId: number) {
        this.isLoading = true;
        this.selection.clear();
        this.taskService.getTasksByProject(projectId).subscribe({
            next: (res: Tache[]) => {
                this.tasks = res;
                this.isLoading = false;
            },
            error: (err: any) => {
                console.error('Error loading tasks:', err);
                this.isLoading = false;
            }
        });
    }

    saveTask(task: Tache) {
        // Send minimal payload to ensure core backend logic works without NPEs
        const updatePayload = {
            id: task.id,
            pricingModel: task.pricingModel,
            billable: task.billable,
            dailyRate: task.dailyRate || 0,
            cost: task.cost || 0
        };

        this.taskService.Update(null, updatePayload).subscribe({
            next: (res: any) => {
                this.snackBar.open('Financial details updated!', 'Close', { duration: 3000, panelClass: 'success-snackbar' });
            },
            error: (err: any) => {
                console.error('Update failed:', err);
                const msg = err.error?.message || 'Failed to update. Check permissions.';
                this.snackBar.open(msg, 'Close', { duration: 5000, panelClass: 'error-snackbar' });
            }
        });
    }

    /** Whether the number of selected elements matches the total number of rows. */
    isAllSelected() {
        const numSelected = this.selection.selected.length;
        const numRows = this.tasks.length;
        return numSelected === numRows;
    }

    /** Selects all rows if they are not all selected; otherwise clear selection. */
    masterToggle() {
        this.isAllSelected() ?
            this.selection.clear() :
            this.tasks.forEach(row => this.selection.select(row));
    }

    get totalProjectCost(): number {
        return this.tasks.reduce((acc, t) => acc + (t.cost || 0), 0);
    }

    get billableTasksCount(): number {
        return this.tasks.filter(t => t.billable).length;
    }

    get completionRate(): number {
        if (this.tasks.length === 0) return 0;
        const potential = this.tasks.length;
        const closed = this.tasks.filter(t => ['RESOLVED', 'REJECTED'].includes(t.status?.toUpperCase())).length;
        return Math.round((closed / potential) * 100);
    }

    applyBulkUpdate(pricingModel: string, billable: any) {
        if (!this.selection.hasValue()) return;
        if (!pricingModel && billable === undefined) return;

        const isBillable = String(billable) === 'true';
        const tasksToUpdate = this.selection.selected;
        let completed = 0;
        let failed = 0;

        tasksToUpdate.forEach(task => {
            const updatePayload = {
                id: task.id,
                pricingModel: pricingModel || task.pricingModel,
                billable: billable !== undefined ? isBillable : task.billable,
                dailyRate: task.dailyRate || 0,
                cost: task.cost || 0
            };

            this.taskService.Update(null, updatePayload).subscribe({
                next: () => {
                    // Update local model for immediate UI feedback
                    if (pricingModel) task.pricingModel = pricingModel as any;
                    if (billable !== undefined) task.billable = isBillable;

                    completed++;
                    this.checkBulkCompletion(completed, failed, tasksToUpdate.length);
                },
                error: (err) => {
                    console.error('Bulk update error:', err);
                    failed++;
                    this.checkBulkCompletion(completed, failed, tasksToUpdate.length);
                }
            });
        });
    }

    private checkBulkCompletion(c: number, f: number, total: number) {
        if (c + f === total) {
            this.snackBar.open(`${c} tasks updatedSuccessfully!` + (f > 0 ? ` ${f} updates failed.` : ''), 'Close', {
                duration: 4000,
                panelClass: f > 0 ? 'error-snackbar' : 'success-snackbar'
            });
            this.selection.clear();
        }
    }

    exportToCSV(): void {
        if (!this.selectedProject || this.tasks.length === 0) {
            this.snackBar.open('No data to export. Please select a project with tasks.', 'Close', { duration: 3000 });
            return;
        }

        const headers = ['Task ID', 'Task Name', 'Status', 'Priority', 'Pricing Model', 'Billable', 'Daily Rate', 'Cost'];
        const csvData = this.tasks.map(t => [
            t.id,
            t.nom,
            t.status,
            t.priority,
            t.pricingModel || '-',
            t.billable ? 'YES' : 'NO',
            t.dailyRate || 0,
            t.cost || 0
        ]);

        let csvContent = "data:text/csv;charset=utf-8,"
            + `Project: ,${this.selectedProject.projectName}\n`
            + `Total Cost: ,${this.totalProjectCost}\n\n`
            + headers.join(",") + "\n"
            + csvData.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        const fileName = `SIMEG_Financials_${this.selectedProject.projectName}_${new Date().toISOString().split('T')[0]}.csv`;
        link.setAttribute("download", fileName);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        this.snackBar.open('Financial report exported successfully', 'Close', { duration: 3000 });
    }
}
