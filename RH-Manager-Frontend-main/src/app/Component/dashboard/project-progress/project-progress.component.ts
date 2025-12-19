import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ProjectService } from '../../../Services/project.service';
import { TokenStorageService } from '../../../Services/token.service';

interface ProjectProgress {
  projectId: number;
  projectName: string;
  teamName: string;
  teamId: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  openTasks: number;
  progressPercentage: number;
  overdueTasks: number;
  status: string;
}

@Component({
  selector: 'app-project-progress',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressBarModule,
    MatTableModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './project-progress.component.html',
  styleUrl: './project-progress.component.css'
})
export class ProjectProgressComponent implements OnInit {
  projects: ProjectProgress[] = [];
  displayedColumns: string[] = ['projectName', 'teamName', 'progress', 'tasks', 'status', 'actions'];

  constructor(
    private projectService: ProjectService,
    private tokenStorage: TokenStorageService,
    private router: Router,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.loadProjectProgress();
  }

  loadProjectProgress(): void {
    const userId = this.tokenStorage.getUser() as number;
    this.projectService.getProjectProgressOverview(userId).subscribe(
      (data: any) => {
        this.projects = data as ProjectProgress[];
      },
      (error) => {
        this.snackBar.open('Error loading project progress', '❌', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      }
    );
  }

  viewProjectDetails(projectId: number): void {
    this.router.navigate(['/Dashboard/Project', projectId]);
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'ON_TRACK':
        return 'check_circle';
      case 'AT_RISK':
        return 'warning';
      case 'BEHIND':
        return 'error';
      default:
        return 'info';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'ON_TRACK':
        return 'status-on-track';
      case 'AT_RISK':
        return 'status-at-risk';
      case 'BEHIND':
        return 'status-behind';
      default:
        return '';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'ON_TRACK':
        return 'On Track';
      case 'AT_RISK':
        return 'At Risk';
      case 'BEHIND':
        return 'Behind';
      default:
        return status;
    }
  }
}
