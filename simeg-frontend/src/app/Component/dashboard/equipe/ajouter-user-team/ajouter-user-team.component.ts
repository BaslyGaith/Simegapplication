import { Component, Inject, OnInit } from '@angular/core';
import { Utilisateur } from "../../../../Models/utilisateur";
import { FormsModule } from "@angular/forms";
import { EquipeService } from "../../../../Services/Projet/equipe.service";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { CommonModule, NgForOf, NgIf, AsyncPipe } from "@angular/common";
import { Projet } from "../../../../Models/projet";

import { MatSnackBar } from "@angular/material/snack-bar";

import { MatAutocompleteModule } from "@angular/material/autocomplete";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatSelectModule } from "@angular/material/select";
import { MatOptionModule } from "@angular/material/core";
import { MatListModule } from "@angular/material/list";
import { ReactiveFormsModule, FormControl } from "@angular/forms";
import { map, startWith } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-ajouter-user-team',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    AsyncPipe,
    MatAutocompleteModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatSelectModule,
    MatOptionModule,
    MatListModule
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

  userControl = new FormControl('');
  filteredUsers!: Observable<Utilisateur[]>;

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
          // Exclude if user is inactive
          if (!user.status) return false;

          // Exclude if user is the manager
          if (managerId && user.id === managerId) return false;
          
          // Exclude if user is the director
          if (directorId && user.id === directorId) return false;
          
          // Exclude if user is already a member
          if (existingMemberIds.includes(user.id)) return false;
          
          return true;
        });

        this.filteredUsers = this.userControl.valueChanges.pipe(
          startWith(''),
          map(value => this._filter(value || ''))
        );
      });
    }
    else if (this.action == "add project") {
      this.equipeService.getProjects().subscribe((res: any) => {
        console.log('Available projects received:', res);
        this.projectList = res;
      });
    }
  }

  private _filter(value: string | Utilisateur): Utilisateur[] {
    const filterValue = typeof value === 'string' ? value.toLowerCase() : '';
    return this.UsersList.filter(user => 
      (user.prenom + ' ' + user.nom).toLowerCase().includes(filterValue)
    );
  }

  displayFn(user: Utilisateur): string {
    return user ? user.prenom + ' ' + user.nom : '';
  }

  onUserSelected(event: any) {
    const user = event.option.value;
    this.selectedUserId = user.id;
  }

  onUserListSelected(event: any) {
    const user = event.options[0].value;
    this.selectedUserId = user.id;
    console.log('Member selected:', this.selectedUserId);
  }

  onProjectSelected(event: any) {
    this.selectedProjectId = event.options[0].value;
    console.log('Project selected:', this.selectedProjectId);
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
    // If no user was explicitly selected from autocomplete, try to find the first match by name
    if (!this.selectedUserId && this.userControl.value) {
      const typedValue = typeof this.userControl.value === 'string' ? this.userControl.value.toLowerCase() : '';
      const match = this.UsersList.find(u => 
        ((u.prenom || '') + ' ' + (u.nom || '')).toLowerCase().includes(typedValue) ||
        (u.email && u.email.toLowerCase().includes(typedValue))
      );
      if (match && match.id) {
        this.selectedUserId = match.id;
      }
    }

    if (!this.selectedUserId) {
      this._snackBar.open('Please select a member from the list', '⚠️', { duration: 3000 });
      return;
    }

    console.log('Adding user ID:', this.selectedUserId);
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
