import { Inject, NgModule } from '@angular/core';

import { FormsModule } from '@angular/forms'; // Import FormsModule



import { Component } from '@angular/core';
import { EquipeService } from '../../../../Services/Projet/equipe.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Utilisateur } from "../../../../Models/utilisateur";
import { NgForOf, NgIf } from "@angular/common";
import { MatIcon } from "@angular/material/icon";

@Component({
  selector: 'app-ajouter-equipe-dialog',
  standalone: true,
  imports: [
    FormsModule,
    NgForOf,
    NgIf,
    MatIcon
  ],
  templateUrl: './ajouter-equipe-dialog.component.html',
  styleUrl: './ajouter-equipe-dialog.component.css'
})
export class AjouterEquipeDialogComponent {
  teamName: string = '';
  domain: string = '';
  selectedUserId !: number;
  selectedDirectorId !: number;
  UsersList: Utilisateur[] = [] as Utilisateur[];
  DirectorsList: Utilisateur[] = [] as Utilisateur[];

  // Dropdown state
  managerDropdownOpen: boolean = false;
  directorDropdownOpen: boolean = false;

  // Search state
  managerSearchQuery: string = '';
  directorSearchQuery: string = '';

  constructor(private equipeService: EquipeService, public dialogRef: MatDialogRef<AjouterEquipeDialogComponent>, @Inject(MAT_DIALOG_DATA) public data: any) { }

  ngOnInit(): void {
    // ... existing code ...
    // Fetch available users (not in any team) and filter by role
    this.equipeService.getAvailableManagers().subscribe((res: any) => {
      // Filter for Project Manager: MANAGER, DIRECTOR, or RH roles
      this.UsersList = res.filter((user: Utilisateur) =>
        user.type === 'MANAGER' || user.type === 'DIRECTOR' || user.type === 'RH'
      );
    });

    // Fetch directors: only DIRECTOR or ADMINISTRATOR roles
    this.equipeService.getEligibleDirectors().subscribe((res: any) => {
      // Filter for Director: only DIRECTOR or ADMINISTRATOR roles
      this.DirectorsList = res.filter((user: Utilisateur) =>
        user.type === 'DIRECTOR' || user.type === 'ADMINISTRATEUR'
      );
    });

    if (this.data.action === "update") {
      this.teamName = this.data.teamData.nom;
      this.domain = this.data.teamData.domaine;
      this.selectedUserId = this.data.teamData.chef.id;
      this.selectedDirectorId = this.data.teamData.director?.id;
    }
  }

  // Filter methods
  getFilteredManagers(): Utilisateur[] {
    if (!this.managerSearchQuery) {
      return this.UsersList;
    }
    const query = this.managerSearchQuery.toLowerCase();
    return this.UsersList.filter(user =>
      (user.nom && user.nom.toLowerCase().includes(query)) ||
      (user.prenom && user.prenom.toLowerCase().includes(query))
    );
  }

  getFilteredDirectors(): Utilisateur[] {
    if (!this.directorSearchQuery) {
      return this.DirectorsList;
    }
    const query = this.directorSearchQuery.toLowerCase();
    return this.DirectorsList.filter(user =>
      (user.nom && user.nom.toLowerCase().includes(query)) ||
      (user.prenom && user.prenom.toLowerCase().includes(query))
    );
  }

  // Toggle dropdowns
  toggleManagerDropdown() {
    this.managerDropdownOpen = !this.managerDropdownOpen;
    if (this.managerDropdownOpen) {
      this.directorDropdownOpen = false;
      this.managerSearchQuery = ''; // Reset search on open
    }
  }

  toggleDirectorDropdown() {
    this.directorDropdownOpen = !this.directorDropdownOpen;
    if (this.directorDropdownOpen) {
      this.managerDropdownOpen = false;
      this.directorSearchQuery = ''; // Reset search on open
    }
  }

  // Select manager
  selectManager(userId: number) {
    this.selectedUserId = userId;
    this.managerDropdownOpen = false;
  }

  // Select director
  selectDirector(userId: number | null) {
    this.selectedDirectorId = userId as any;
    this.directorDropdownOpen = false;
  }

  getSelectedUserName(userId: number, users: Utilisateur[]): string {
    if (!users) return '';
    const user = users.find(u => u.id === userId);
    return user ? `${user.prenom} ${user.nom}` : '';
  }

  onSubmit() {
    const team = {
      nom: this.teamName,
      domaine: this.domain,
      chef: { id: this.selectedUserId },
      director: this.selectedDirectorId ? { id: this.selectedDirectorId } : null
    };

    if (this.data.action === "update") {
      this.updateTeam(team);
    } else {
      this.addTeam(team);
    }
  }

  addTeam(team: any) {
    this.equipeService.Create(team).subscribe(
      (response: any) => {
        console.log('Team added successfully:', response);
        this.dialogRef.close('success');
      },
      (error: any) => {
        console.error('Error adding team:', error);
      }
    );
  }

  updateTeam(team: any) {
    this.equipeService.Update(this.data.teamData.id, team).subscribe(
      (response: any) => {
        console.log('Team updated successfully:', response);
        this.dialogRef.close('success');
      },
      (error: any) => {
        console.error('Error updating team:', error);
      }
    );
  }
}
