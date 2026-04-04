import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from "@angular/material/snack-bar";
import { TokenStorageService } from "../../../Services/token.service";
import { Router, RouterLink } from "@angular/router";
import { MatIcon } from "@angular/material/icon";
import { FormsModule } from "@angular/forms";
import { MatSlideToggleModule } from "@angular/material/slide-toggle";
import { ProjectService } from "../../../Services/project.service";
import { TeamService } from "../../../Services/team.service";
import { CommonModule } from "@angular/common";
import { MatDialog } from "@angular/material/dialog";
import { ProjetHistoriqueDialogComponent } from "./projet-historique-dialog/projet-historique-dialog.component";


import { MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';

@Component({
  selector: 'app-project',
  standalone: true,
  imports: [
    RouterLink,
    MatIcon,
    FormsModule,
    CommonModule,
    MatFormField,
    MatLabel,
    MatInput,
    MatSelect,
    MatOption,
    MatSlideToggleModule,
    MatSuffix
  ],
  templateUrl: './project.component.html',
  styleUrl: './project.component.css'
})
export class ProjectComponent implements OnInit {
  projectData: any[] = [];
  filtredProjects: any[] = [];
  newProject = {
    projectName: '',
    projectDesc: '',
    status: 'open',
    startDate: '',
    endDate: '',
    idteam: '',
  };
  type: any;
  teams: any[] = [];

  searchName: string = '';
  searchStatus: string = '';


  constructor(
    private projectService: ProjectService,
    private teamService: TeamService,

    private matSnackBar: MatSnackBar,
    private tokenStorage: TokenStorageService,
    private router: Router,
    public dialog: MatDialog
  ) {
    //this.getProjectsByRole();
  }

  ngOnInit(): void {
    this.type = this.tokenStorage.getRole();
    this.getProjectsByRole();
  }

  // Check if user has permission to create projects
  canCreateProject(): boolean {
    const role = this.tokenStorage.getRole();
    return ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'FINANCIAL', 'MANAGER'].includes(role);
  }

  // Get project based on the role granted
  getProjectsByRole() {
    const role = this.tokenStorage.getRole();
    // Manager added to the list of roles that can see all projects
    if (['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'FINANCIAL', 'MANAGER', 'EMPLOYE'].includes(role)) {
      this.getAllProjects();
    } else {
      this.getProjectByUser();
    }
  }
  //Get All projects
  getAllProjects() {
    this.projectService.getAll().subscribe(
      (response: any[]) => {
        this.projectData = response;
        this.filtredProjects = this.projectData;

        // Initial sorting or filtering if needed
        this.applyFilters();
      },
      () => {
        this.matSnackBar.open('Error while loading projects', '❌', {
          duration: 2000,
          panelClass: ['red-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      }
    );
  }

  // Get projects based on the working team on it
  getProjectByUser() {
    this.projectService
      .getProejctByUserId(this.tokenStorage.getUser() as number)
      .subscribe(
        (res: any) => {
          if (this.projectData.length > 0) {
            this.projectData = this.removeDuplicates(
              this.projectData.concat(res)
            );
            this.filtredProjects = this.projectData; // Update filtered directly
            this.applyFilters();
          } else {
            this.projectData = res;
            this.filtredProjects = this.projectData;
          }
        },
        () => {
          this.matSnackBar.open('Error while loading projects', '❌', {
            duration: 2000,
            panelClass: ['red-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
        }
      );
  }
  // gGet porjects that the current authenticated user is in charge on them
  getProjectsBySuperViser() {
    this.projectService
      .getProejctBySuperviserId(this.tokenStorage.getUser() as number)
      .subscribe(
        (res: any) => {
          this.projectData = res;
          this.filtredProjects = this.projectData;
          this.getProjectByUser();
        },
        () => {
          this.matSnackBar.open('Error while loading projects', '❌', {
            duration: 2000,
            panelClass: ['red-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
        }
      );
  }

  // Filter projects based on search and status
  applyFilters() {
    this.filtredProjects = this.projectData.filter(project => {
      // 1. Search Name
      const nameMatch = !this.searchName ||
        (project.projectName && project.projectName.toLowerCase().includes(this.searchName.toLowerCase()));

      // 2. Search Status
      let statusMatch = true;
      if (this.searchStatus) {
        if (this.searchStatus === 'CLOSED') {
          statusMatch = project.status === 'CLOSED';
        } else {
          statusMatch = project.status === this.searchStatus;
        }
      }

      return nameMatch && statusMatch;
    });
  }

  // Legacy filter method (optional to keep or remove, keeping for safety but not using in new UI)
  filterProjects(type: string) {
    // ... legacy
  }
  // Get all teams to choose from them when creating a new project
  openModel() {
    this.teamService.getAll().subscribe(
      (res: any[]) => {
        // Only allow active teams
        this.teams = res.filter(t => t.status !== 'INACTIVE');
        console.log(this.teams);
      },
      () => {
        this.matSnackBar.open('Error while loading teams', '❌', {
          duration: 2000,
          panelClass: ['red-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      }
    );
  }

  // Function to create a new Project
  onSubmit() {
    if (this.newProject.projectName && this.newProject.projectDesc && this.newProject.startDate && this.newProject.endDate) {
      this.projectService
        .CreateProject(this.newProject.idteam, this.newProject)
        .subscribe(
          (res: any) => {
            this.projectData.push(res);
            this.filtredProjects = this.projectData;
            this.matSnackBar.open('Project created successfully', '✅', {
              duration: 3000,
              horizontalPosition: 'right',
              verticalPosition: 'top'
            });
            // Reset form
            this.newProject = {
              projectName: '',
              projectDesc: '',
              status: 'open',
              startDate: '',
              endDate: '',
              idteam: '',
            };
          },
          (error) => {
            // Check if it's a permission error
            const errorMessage = error.error || 'Error while creating project';

            if (error.status === 403 || errorMessage.includes("don't have permission")) {
              this.matSnackBar.open("You don't have permission to create projects", '🔒', {
                duration: 4000,
                panelClass: ['red-snackbar'],
                horizontalPosition: 'right',
                verticalPosition: 'top',
              });
            } else {
              this.matSnackBar.open(errorMessage, '❌', {
                duration: 2000,
                panelClass: ['red-snackbar'],
                horizontalPosition: 'right',
                verticalPosition: 'top',
              });
            }
          }
        );
    } else {
      this.matSnackBar.open(
        'Please fill all the required fields (Name, Description)',
        '❌',
      )
    }
  }
  // Delete Project From DataBase
  deleteProject(item: any) {
    if (confirm("Are sure you want to delete this project ?")) {
      this.projectService.Delete(item).subscribe(
        () => {
          this.router
            .navigateByUrl('/', { skipLocationChange: true })
            .then(() => {
              this.router.navigate(['/Project']);
              this.getAllProjects();
              this.matSnackBar.open('Project deleted successfully', '✅', {
                duration: 3000,
                horizontalPosition: 'right',
                verticalPosition: 'top'
              });
            });
        },
        () => {
          this.matSnackBar.open('Error while deleting project', '❌', {
            duration: 2000,
            panelClass: ['red-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
        }
      );
    }
  }
  // Remove the duplicates Projects in a list of projects
  removeDuplicates(objects: any[]): any[] {
    return objects.filter(
      (obj, index, self) => index === self.findIndex((o) => o.id === obj.id)
    );
  }

  getDaysUntil(dateStr: any): number {
    if (!dateStr) return 0;
    const today = new Date();
    const endDate = new Date(dateStr);
    const diffTime = endDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  openHistory(item: any) {
    this.dialog.open(ProjetHistoriqueDialogComponent, {
      width: '800px',
      data: item
    });
  }
}

