import { Component, Injectable } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AjouterEquipeDialogComponent } from './ajouter-equipe-dialog/ajouter-equipe-dialog.component';
import { EquipeHistoriqueDialogComponent } from './equipe-historique-dialog/equipe-historique-dialog.component';
import { EquipeService } from '../../../Services/Projet/equipe.service';
import { Equipe } from '../../../Models/equipe';
import { NgForOf, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from "@angular/router";
import { MatIcon } from "@angular/material/icon";
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { TokenStorageService } from '../../../Services/token.service';

@Component({
  selector: 'app-equipe',
  standalone: true,
  imports: [NgForOf, NgIf, FormsModule, RouterLink, MatIcon, MatSnackBarModule, MatFormField, MatLabel, MatInput, MatSelect, MatOption, MatSuffix, MatDialogModule],
  templateUrl: './equipe.component.html',
  styleUrl: './equipe.component.css'
})
export class EquipeComponent {
  teams: Equipe[] = [];
  filteredTeams: Equipe[] = [];
  searchName: string = '';
  searchStatus: string = '';
  userRole: string = '';

  constructor(
    private dialog: MatDialog,
    private equipeService: EquipeService,
    private _snackBar: MatSnackBar,
    private tokenStorageService: TokenStorageService
  ) { }

  ngOnInit(): void {
    this.userRole = this.tokenStorageService.getRole();
    this.getAllTeams();
  }

  getAllTeams(): void {
    this.equipeService.getAll().subscribe(
      (data: Equipe[]) => {
        this.teams = data;
        this.filteredTeams = data;
        this.applyFilters();
      },
      (error: any) => {
        console.error('Error fetching teams:', error);
      }
    );
  }

  applyFilters(): void {
    this.filteredTeams = this.teams.filter(team => {
      const nameMatch = !this.searchName ||
        team.nom.toLowerCase().includes(this.searchName.toLowerCase());

      const statusMatch = !this.searchStatus ||
        team.status?.toLowerCase() === this.searchStatus.toLowerCase();

      return nameMatch && statusMatch;
    });
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(AjouterEquipeDialogComponent, {
      width: '800px',
      maxHeight: '90vh',
      panelClass: 'no-padding-dialog',
      data: { action: 'add' }
    });
    dialogRef.afterClosed().subscribe(result => {
      console.log('Dialog result:', result);
      if (result === 'success') {
        console.log('Refreshing team list...');
        this._snackBar.open('Team created successfully', '✅', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });
        this.ngOnInit();
      }
    });
  }

  openEditDialog(team: Equipe): void {
    const dialogRef = this.dialog.open(AjouterEquipeDialogComponent, {
      width: '800px',
      maxHeight: '90vh',
      panelClass: 'no-padding-dialog',
      data: { action: 'update', teamData: team }
    });
    dialogRef.afterClosed().subscribe(result => {
      console.log('Dialog result:', result);
      if (result === 'success') {
        console.log('Refreshing team list...');
        this._snackBar.open('Team updated successfully', '✅', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });
        this.ngOnInit();
      }
    });
  }

  openHistory(team: Equipe): void {
    this.dialog.open(EquipeHistoriqueDialogComponent, {
      width: '800px',
      data: team
    });
  }

  getActiveMembersCount(team: Equipe): number {
    if (!team.membres) return 0;
    // Count users with status: true (Active/Available in DB)
    return team.membres.filter(m => m.status === true).length;
  }

  getActiveProjectsCount(team: Equipe): number {
    if (!team.projets) return 0;
    // Count projects in an active state (IN_PROGRESS, OPEN,ACTIVE, etc.)
    const activeStatuses = ['IN_PROGRESS', 'OPEN', 'ACTIVE', 'STARTED'];
    return team.projets.filter(p => activeStatuses.includes((p.status || '').toUpperCase())).length;
  }
}
