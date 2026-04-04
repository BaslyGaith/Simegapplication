import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { EquipeService } from '../../../../Services/Projet/equipe.service';
import { DatePipe, NgClass, NgForOf, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-equipe-historique-dialog',
  standalone: true,
  imports: [
    NgIf, NgForOf, NgClass, DatePipe, FormsModule,
    MatFormFieldModule, MatInputModule, MatDatepickerModule,
    MatNativeDateModule, MatIconModule, MatButtonModule, MatTooltipModule
  ],
  templateUrl: './equipe-historique-dialog.component.html',
  styleUrl: './equipe-historique-dialog.component.css'
})
export class EquipeHistoriqueDialogComponent implements OnInit {
  teamHistory: any[] = [];
  taskDetails: any[] = [];
  teamCreation: any;

  // Filter variables
  searchDateGeneral: string = '';
  searchDateTask: string = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private equipeService: EquipeService,
    public dialogRef: MatDialogRef<EquipeHistoriqueDialogComponent>
  ) { }

  ngOnInit(): void {
    if (this.data.creationDate) {
      this.teamCreation = { date: this.data.creationDate, acteur: 'System/Legacy' };
    }
    this.loadHistory();
    this.loadTaskDetails();
  }

  loadHistory() {
    this.equipeService.getTeamHistory(this.data.id).subscribe((res: any[]) => {
      this.teamHistory = res;
      const historyCreation = this.teamHistory.find(h => h.type === 'CREATION');
      if (historyCreation) {
        this.teamCreation = historyCreation;
      }
    });
  }

  loadTaskDetails() {
    this.equipeService.getTeamTasksDetails(this.data.id).subscribe((res: any[]) => {
      this.taskDetails = res;
    });
  }

  get filteredTeamHistory() {
    if (!this.searchDateGeneral) return this.teamHistory;
    return this.teamHistory.filter(item => {
      const itemDate = new Date(item.date).toLocaleDateString();
      const searchDate = new Date(this.searchDateGeneral).toLocaleDateString();
      return itemDate === searchDate;
    });
  }

  get filteredTaskDetails() {
    if (!this.searchDateTask) return this.taskDetails;
    return this.taskDetails.filter(task => {
      // Assuming res from getTeamTasksDetails has createdAt or similar. 
      // If it's a Tache detail object from the backend, it usually has the date it was assigned or created.
      const taskDate = task.createdAt || task.dateCreation || task.dateDebut;
      if (!taskDate) return true;
      const itemDate = new Date(taskDate).toLocaleDateString();
      const searchDate = new Date(this.searchDateTask).toLocaleDateString();
      return itemDate === searchDate;
    });
  }

  formatStatus(status: string): string {
    if (!status) return 'Unknown';
    return status.replace(/_/g, ' ').toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  clearGeneralFilter() {
    this.searchDateGeneral = '';
  }

  clearTaskFilter() {
    this.searchDateTask = '';
  }

  close() {
    this.dialogRef.close();
  }
}
