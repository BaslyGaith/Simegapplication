import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { EquipeService } from '../../../../Services/Projet/equipe.service';
import { DatePipe, NgForOf, NgIf } from '@angular/common';

@Component({
  selector: 'app-equipe-historique-dialog',
  standalone: true,
  imports: [NgIf, NgForOf, DatePipe],
  templateUrl: './equipe-historique-dialog.component.html',
  styleUrl: './equipe-historique-dialog.component.css'
})
export class EquipeHistoriqueDialogComponent implements OnInit {
  teamHistory: any[] = [];
  taskDetails: any[] = [];
  teamCreation: any;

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

  close() {
    this.dialogRef.close();
  }
}
