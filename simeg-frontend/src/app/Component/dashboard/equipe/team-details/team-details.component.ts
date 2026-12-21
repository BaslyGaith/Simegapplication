import { Component, OnInit } from '@angular/core';
import { Equipe } from "../../../../Models/equipe";
import { ProjectService } from "../../../../Services/project.service";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { EquipeService } from "../../../../Services/Projet/equipe.service";
import { TokenStorageService } from "../../../../Services/token.service";
import { MatSnackBar } from "@angular/material/snack-bar";
import { DomSanitizer, SafeUrl } from "@angular/platform-browser";
import { Projet } from "../../../../Models/projet";
import { FormControl, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { Utilisateur } from "../../../../Models/utilisateur";
import { UserService } from "../../../../Services/user.service";
import { MatSlideToggle } from "@angular/material/slide-toggle";
import { CommonModule, NgForOf, NgIf } from "@angular/common";
import { MatFormField, MatLabel } from "@angular/material/form-field";
import { MatOption, MatSelect } from "@angular/material/select";
import { MatIcon } from "@angular/material/icon";
import { MatList, MatListItem } from "@angular/material/list";
import { MatDivider } from "@angular/material/divider";
import { MatSelectTrigger } from "@angular/material/select";
import { AjouterEquipeDialogComponent } from "../ajouter-equipe-dialog/ajouter-equipe-dialog.component";
import { AjouterUserTeamComponent } from "../ajouter-user-team/ajouter-user-team.component";
import { MatDialog, MatDialogModule } from "@angular/material/dialog";
import { EquipeHistoriqueDialogComponent } from "../equipe-historique-dialog/equipe-historique-dialog.component";
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-team-details',
  standalone: true,
  imports: [
    CommonModule,
    MatSlideToggle,
    RouterLink,
    MatIcon,
    FormsModule,
    MatDialogModule,
    MatTooltipModule
  ],
  templateUrl: './team-details.component.html',
  styleUrl: './team-details.component.css'
})
export class TeamDetailsComponent implements OnInit {
  id: string = '';
  teamData: Equipe = new Equipe();
  usersData: Utilisateur[] = [];
  ManagerData: Utilisateur = new Utilisateur();
  ProjectData: Projet[] = [];
  userRole: string = '';

  constructor(
    private projectService: ProjectService,
    public ar: ActivatedRoute,
    private teamService: EquipeService,
    private userService: UserService,
    private tokenStorage: TokenStorageService,
    private router: Router,
    privateXYSnackBar: MatSnackBar, // Note: Keeping original naming if possible, but standard is preferred
    private _snackBar: MatSnackBar,
    private sanitizer: DomSanitizer,
    private dialog: MatDialog
  ) {
    this.ar.params.subscribe((data) => {
      this.id = data['id'];
    });
  }

  ngOnInit(): void {
    this.userRole = this.tokenStorage.getRole();
    this.loadTeamData();
  }

  loadTeamData() {
    // 1. Get Team Basic Info
    this.teamService.get(this.id).subscribe((res: Equipe) => {
      this.teamData = res;
    });

    // 2. Get Team Members (Now includes profile images from backend)
    this.teamService.getTeamMembers(this.id).subscribe((res: any) => {
      this.usersData = res;
    });

    // 3. Get Project Manager
    this.teamService.getTeamManager(this.id).subscribe((res: Utilisateur) => {
      this.ManagerData = res;
    });

    // 4. Get Projects
    this.teamService.getTeamProjects(this.id).subscribe((res: any) => {
      this.ProjectData = res;
    });
  }

  removeUser(userId: number) {
    if (confirm("Are you sure you want to remove this user from the team?")) {
      this.teamService.deleteUser(this.teamData.id, userId).subscribe(
        () => {
          this.showSuccess('User removed successfully');
          this.loadTeamData(); // Reload all data
        },
        (error) => this.showError('Error removing user')
      );
    }
  }

  removeProject(projectId: number) {
    if (confirm("Are you sure you want to remove this project from the team?")) {
      this.teamService.deleteProject(this.teamData.id, projectId).subscribe(
        () => {
          this.showSuccess('Project removed successfully');
          this.loadTeamData();
        },
        (error) => {
          // Display the backend error message if available
          let errorMessage = 'Error removing project';
          if (error.error && typeof error.error === 'string') {
            errorMessage = error.error;
          } else if (error.error && error.error.message) {
            errorMessage = error.error.message;
          } else if (error.message) {
            errorMessage = error.message;
          }

          this.showError(errorMessage);
        }
      );
    }
  }

  changeStatus() {
    const statusUpper = (this.teamData.status || '').toUpperCase();
    const newStatus = (statusUpper === 'ACTIVE' || statusUpper === 'ACTIVATED') ? 'INACTIVE' : 'ACTIVE';
    
    // Core teams protection
    const coreTeams = ['IT Support Team', 'Administrator Team', 'RH Team'];
    const isCoreTeam = coreTeams.includes(this.teamData.nom) && (this.teamData.domaine === 'General' || !this.teamData.domaine);
    
    if (isCoreTeam && newStatus === 'INACTIVE') {
      this.showError("These core teams cannot be deactivated.");
      // Revert toggle immediately
      this.loadTeamData();
      return;
    }

    const originalStatus = this.teamData.status;

    // Optimistic update
    this.teamData.status = newStatus;

    // Send minimal object to avoid JSON deserialization issues with nested projects/members
    const statusUpdate = {
      id: this.teamData.id,
      nom: this.teamData.nom,
      status: newStatus,
      domaine: this.teamData.domaine
    };

    this.teamService.Update(this.teamData.id, statusUpdate).subscribe(
      () => {
        this.showSuccess('Team status updated');
        // Refresh local data to be sure
        this.loadTeamData();
      },
      (error) => {
        this.teamData.status = originalStatus; // Revert
        const msg = error.error?.message || error.message || 'Error updating status';
        this.showError(msg);
      }
    );
  }

  openUpdateDialog(): void {
    const dialogRef = this.dialog.open(AjouterEquipeDialogComponent, {
      width: '400px',
      height: '330px',
      data: {
        teamData: { ...this.teamData }, // Pass copy
        action: 'update'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'success') {
        this.showSuccess('Team updated successfully');
        this.loadTeamData();
      }
    });
  }

  openAddUser() {
    const dialogRef = this.dialog.open(AjouterUserTeamComponent, {
      width: '450px',
      height: '500px', // Adjusted to fit search + integrated list
      data: {
        teamId: this.teamData.id,
        action: 'add user',
        managerId: this.ManagerData?.id,
        directorId: this.teamData.director?.id,
        existingMemberIds: this.usersData.map(u => u.id)
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'success') {
        this.showSuccess('User added successfully');
        this.loadTeamData();
      }
    });
  }

  openAddProject() {
    const dialogRef = this.dialog.open(AjouterUserTeamComponent, {
      width: '450px',
      height: '380px', // Adjusted for list
      data: { teamId: this.teamData.id, action: 'add project' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'success') {
        this.showSuccess('Project added successfully');
        this.loadTeamData();
      }
    });
  }

  openHistory() {
    this.dialog.open(EquipeHistoriqueDialogComponent, {
      width: '800px',
      data: this.teamData
    });
  }

  private showSuccess(msg: string) {
    this._snackBar.open(msg, '✅', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top'
    });
  }

  private showError(msg: string) {
    this._snackBar.open(msg, '❌', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    });
  }
}
