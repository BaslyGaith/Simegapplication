import { Component, Inject, OnInit } from '@angular/core';
import { Utilisateur } from "../../../../Models/utilisateur";
import { FormsModule } from "@angular/forms";
import { EquipeService } from "../../../../Services/Projet/equipe.service";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { NgForOf, NgIf } from "@angular/common";
import { Projet } from "../../../../Models/projet";

import { MatSnackBar } from "@angular/material/snack-bar";

@Component({
  selector: 'app-ajouter-user-team',
  standalone: true,
  imports: [
    FormsModule,
    NgForOf,
    NgIf
  ],
  templateUrl: './ajouter-user-team.component.html',
  styleUrl: './ajouter-user-team.component.css'
})
export class AjouterUserTeamComponent implements OnInit {
  UsersList: Utilisateur[] = [] as Utilisateur[];
  projectList: Projet[] = [] as Projet[];
  selectedUserId !: number;
  selectedProjectId!: number;
  selectedUser!: Utilisateur;
  action!: string;
  constructor(@Inject(MAT_DIALOG_DATA) public data: any, private equipeService: EquipeService, private dialogRef: MatDialogRef<AjouterUserTeamComponent>, private _snackBar: MatSnackBar) { }
  ngOnInit(): void {
    this.action = this.data.action;

    if (this.action == "add user") {
      this.equipeService.getUsers().subscribe((res: any) => {
        // Filter out manager, director, and existing members
        const managerId = this.data.managerId;
        const directorId = this.data.directorId;
        const existingMemberIds = this.data.existingMemberIds || [];

        this.UsersList = res.filter((user: Utilisateur) => {
          // Exclude if user is the manager
          if (managerId && user.id === managerId) {
            return false;
          }
          // Exclude if user is the director
          if (directorId && user.id === directorId) {
            return false;
          }
          // Exclude if user is already a member
          if (existingMemberIds.includes(user.id)) {
            return false;
          }
          return true;
        });

        console.log('Filtered UsersList:', this.UsersList);
      });
    }
    else if (this.action == "add project") {
      this.equipeService.getProjects().subscribe((res: any) => {
        this.projectList = res;
      });
    }

  }

  onSubmit() {
    if (this.action == "add user") {
      this.addUser();
    }
    else if (this.action == "add project") {
      this.addProject();
    }

  }
  addUser() {
    console.log(this.selectedUserId);
    // Convert to number to avoid type mismatch error
    const userId = Number(this.selectedUserId);
    this.equipeService.addUser(this.data.teamId, userId).subscribe(
      (response: any) => {
        // Handle success response
        console.log('User added successfully:', response);
        this.dialogRef.close('success');
      },
      (error: any) => {
        console.error('Error adding user:', error);
        // Extract error message from backend response if available
        const errorMessage = error.error && error.error.message ? error.error.message : 'Error adding user';
        this._snackBar.open(errorMessage, '❌', {
          duration: 5000, // Increased duration for readability
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });
      }
    );
  }
  addProject() {
    console.log(this.selectedProjectId);
    // Convert to number to avoid type mismatch error
    const projectId = Number(this.selectedProjectId);
    this.equipeService.addProject(this.data.teamId, projectId).subscribe(
      (response: any) => {
        // Handle success response
        console.log('Project added successfully:', response);
        this.dialogRef.close('success');
      },
      (error: any) => {
        // Handle error response
        console.error('Error adding project:', error);
        alert('Error adding project to team: ' + (error.error?.message || error.message));
      }
    );

  }



}
