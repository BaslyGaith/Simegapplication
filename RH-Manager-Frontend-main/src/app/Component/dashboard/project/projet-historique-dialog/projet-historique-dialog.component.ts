import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ProjectService } from '../../../../Services/project.service';
import { DatePipe, NgClass, NgForOf, NgIf, NgSwitch, NgSwitchCase, NgSwitchDefault } from '@angular/common';

@Component({
    selector: 'app-projet-historique-dialog',
    standalone: true,
    imports: [NgIf, NgForOf, DatePipe, NgClass, NgSwitch, NgSwitchCase, NgSwitchDefault],
    templateUrl: './projet-historique-dialog.component.html',
    styleUrl: './projet-historique-dialog.component.css'
})
export class ProjetHistoriqueDialogComponent implements OnInit {
    projectHistory: any[] = [];
    projectCreation: any;

    // Categorized history
    statusHistory: any[] = [];
    taskHistory: any[] = [];
    teamHistory: any[] = [];
    otherHistory: any[] = [];

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private projectService: ProjectService,
        public dialogRef: MatDialogRef<ProjetHistoriqueDialogComponent>
    ) { }

    ngOnInit(): void {
        // Fallback if no creation history yet
        if (this.data.startDate) {
            this.projectCreation = { date: this.data.startDate, acteur: 'System' };
        }
        this.loadHistory();
    }

    loadHistory() {
        this.projectService.getHistory(this.data.id).subscribe((res: any) => {
            this.projectHistory = res;

            // Find creation record
            const historyCreation = this.projectHistory.find(h => h.type === 'CREATION');
            if (historyCreation) {
                this.projectCreation = historyCreation;
            }

            // Categorize history
            this.categorizeHistory();
        });
    }

    categorizeHistory() {
        this.statusHistory = this.projectHistory.filter(h => h.type === 'STATUS_CHANGE');

        this.taskHistory = this.projectHistory.filter(h =>
            h.type === 'TASK_CREATED' ||
            h.type === 'TASK_ASSIGNED' ||
            h.type === 'TASK_STATUS_CHANGE' ||
            h.type === 'TASK_DELETED' ||
            h.type === 'COMMENT_ADDED' ||
            h.type === 'PARTICIPANT_ADDED' ||
            h.type === 'SUBTASK_ADDED' ||
            h.type === 'ADD_TEAM' || // Legacy task assignments
            (h.type === 'MODIFICATION' && (h.action.includes('Task') || h.action.includes('task')))
        );

        this.teamHistory = this.projectHistory.filter(h =>
            h.type === 'TEAM_ASSIGNED' ||
            h.type === 'TEAM_REMOVED'
        );

        this.otherHistory = this.projectHistory.filter(h =>
            h.type === 'MODIFICATION' &&
            !h.action.includes('Task') &&
            !h.action.includes('task') &&
            h.type !== 'CREATION'
        );
    }

    close() {
        this.dialogRef.close();
    }
}
