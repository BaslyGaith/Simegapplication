import { Component, OnInit } from '@angular/core';
import { TaskService } from "../../../../Services/task.service";
import { TokenStorageService } from "../../../../Services/token.service";
import { ProjectService } from "../../../../Services/project.service";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { MatSnackBar } from "@angular/material/snack-bar";
import { NgForOf, NgIf, CommonModule } from "@angular/common";
import { MatIconModule } from "@angular/material/icon";
import { Tache } from "../../../../Models/tache";
import { EquipeService } from "../../../../Services/Projet/equipe.service";
import { FormControl, FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatAutocompleteModule } from "@angular/material/autocomplete";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { Projet } from '../../../../Models/projet';

import { MatSelectModule } from "@angular/material/select";
import { MatOptionModule } from "@angular/material/core";

interface ProjectTaskGroup {
  projectId: number;
  projectName: string;
  todo: Tache[];
  inProgress: Tache[];
  done: Tache[];
}

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [
    RouterLink,
    MatIconModule,
    NgIf,
    NgForOf,
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatAutocompleteModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatProgressBarModule
  ],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.css'
})
export class TasksComponent implements OnInit {
  fixsedTodoList: any[] = [];
  todoList: Tache[] = [];
  projects: Projet[] = [];
  userId!: number | null;
  projectChosen!: any;
  statusChosen: any = 'all';

  // Search Control
  projectControl = new FormControl('');
  filteredProjects!: Observable<Projet[]>;

  // Board columns
  todoTasks: Tache[] = [];
  inProgressTasks: Tache[] = [];
  doneTasks: Tache[] = [];

  constructor(
    private todoService: TaskService,
    private tokenStorage: TokenStorageService,
    private projectService: ProjectService,
    private route: ActivatedRoute,
    private matSnackBar: MatSnackBar,
    private equipeService: EquipeService
  ) {
    this.userId = this.tokenStorage.getId() as number;
  }

  ngOnInit() {
    this.getTodosByUser();
    this.getProjectByUser();

    this.filteredProjects = this.projectControl.valueChanges.pipe(
      startWith(''),
      map((value: any) => {
        const name = typeof value === 'string' ? value : value?.projectName;
        return name ? this._filter(name as string) : this.projects.slice();
      }),
    );

    this.route.queryParams.subscribe((params) => {
      if (params['projectName'] != null && params['projectId'] != null) {
        // Find the project object to set it correctly for displayWith
        // But since we don't have projects loaded yet in constructor, just setting name is fine if we handle it
        // Actually, projects loading is async. This might be tricky.
        // For now, setting string is OK, the input will show string.
        this.projectControl.setValue(params['projectName']);
        this.projectChosen = params['projectName'];
        this.getTodosByProjectId(params['projectId'], params['projectName']);
      }
    });
  }

  displayFn(project: Projet): string {
    return project && project.projectName ? project.projectName : '';
  }

  displayUser(user: any): string {
    return user && user.prenom ? `${user.prenom} ${user.nom}` : '';
  }

  private _filter(name: string): Projet[] {
    const filterValue = name.toLowerCase();
    return this.projects.filter(project =>
      project.projectName.toLowerCase().includes(filterValue)
    );
  }

  //Get All projects belong to the current authenticated user
  getProjectByUser() {
    this.projectService
      .getProejctByUserId(this.tokenStorage.getId() as number)
      .subscribe(
        (res: any) => {
          this.projects = res;
          // Trigger a value update to refresh the list once data is loaded
          this.projectControl.updateValueAndValidity({ onlySelf: true, emitEvent: true });
        },
        () => {
          this.matSnackBar.open('Error while trying to get Projects', '❌', {
            duration: 2000,
            panelClass: ['red-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
        }
      );
  }

  //Get All Tasks related to the current Authenticated user (Role Based)
  getTodosByUser() {
    this.projectChosen = null; // Reset filter to show "All"
    this.equipeService
      .getTasksByRole(this.tokenStorage.getId() as number)
      .subscribe(
        (res: any) => {
          console.log(res);
          this.todoList = res;
          this.fixsedTodoList = res;
          this.distributeTasks();
        },
        () => {
          this.matSnackBar.open('Error while trying to get Tasks', '❌', {
            duration: 2000,
            panelClass: ['red-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
        }
      );
  }

  groupedTasks: ProjectTaskGroup[] = [];

  // ... (keep existing methods)

  distributeTasks() {
    const groups = new Map<any, ProjectTaskGroup>();

    this.todoList.forEach(task => {
      // Identifier for the group
      const projectId = (task.projet && task.projet.id) ? task.projet.id : -1;
      const projectName = task.projet ? task.projet.projectName : 'No Project';

      if (!groups.has(projectId)) {
        groups.set(projectId, {
          projectId: projectId as number,
          projectName: projectName || 'No Project',
          todo: [],
          inProgress: [],
          done: [],
        });
      }

      const group = groups.get(projectId)!;
      const status = task.status;

      if (status === 'OPEN' || !status) {
        group.todo.push(task);
      } else if (status === 'IN_PROGRESS') {
        group.inProgress.push(task);
      } else if (status === 'RESOLVED') {
        group.done.push(task);
      }
    });

    this.groupedTasks = Array.from(groups.values());

    // Also populate the flat lists for compatibility if needed (optional)
    this.todoTasks = this.todoList.filter(t => t.status === 'OPEN');
    this.inProgressTasks = this.todoList.filter(t => t.status === 'IN_PROGRESS');
    this.doneTasks = this.todoList.filter(t => t.status === 'RESOLVED');

    console.log('Tasks grouped by project:', this.groupedTasks);
  }

  //Filter Tasks By Status
  getTodosByStatus(status: any = this.statusChosen) {
    this.statusChosen = status;
    this.applyFilters();
  }

  applyFilters() {
    let filtered = [...this.fixsedTodoList];

    // Filter by project if chosen via autocomplete
    if (this.projectChosen && typeof this.projectChosen === 'string') {
      filtered = filtered.filter(t => t.projet?.projectName === this.projectChosen);
    }

    // Filter by status
    if (this.statusChosen !== 'all') {
      filtered = filtered.filter((todo: any) => todo.status === this.statusChosen);
    }

    this.todoList = filtered;
    this.distributeTasks();
  }

  // Rewrite getTodosByProjectId to use applyFilters
  getTodosByProjectId(projectId: any, projectName: any) {
    this.projectChosen = projectName;
    this.applyFilters();
  }

  // Count the remaining Subtasks
  countCheckList(item: Tache) {
    let count = 0;
    if (item.sousTaches && item.sousTaches.length > 0) {
      item.sousTaches.forEach((sub: any) => {
        if (sub.isChecked || sub.checked) {
          count++;
        }
      });
      return count + '/' + item.sousTaches.length;
    } else {
      return '0 / 0';
    }
  }

  formatStatus(status: string | undefined): string {
    if (!status) return 'Unknown';
    const s = status.toUpperCase();
    if (s === 'OPEN') return 'To Do';
    if (s === 'IN_PROGRESS') return 'In Progress';
    if (s === 'RESOLVED') return 'Resolved';
    return status;
  }

  formatPriority(priority: string | undefined): string {
    if (!priority) return 'Medium';
    const p = priority.toUpperCase();
    return p.charAt(0) + p.slice(1).toLowerCase();
  }
}



