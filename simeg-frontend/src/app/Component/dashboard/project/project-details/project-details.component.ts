import { Component } from '@angular/core';
import { DomSanitizer, SafeUrl } from "@angular/platform-browser";
import { TokenStorageService } from "../../../../Services/token.service";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { ProjectService } from "../../../../Services/project.service";
import { MatSnackBar } from "@angular/material/snack-bar";
import { MatSlideToggleModule } from "@angular/material/slide-toggle";
import { TaskService } from "../../../../Services/task.service";
import { UserService } from "../../../../Services/user.service";
import { Utilisateur } from "../../../../Models/utilisateur";
import { Projet } from "../../../../Models/projet";
import { FormsModule } from "@angular/forms";
import { CommonModule, DatePipe, NgClass, NgForOf, NgIf, NgStyle, SlicePipe } from "@angular/common";
import { MatIcon } from "@angular/material/icon";
import { Tache } from "../../../../Models/tache";
import { TeamService } from "../../../../Services/team.service";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatSelectModule } from "@angular/material/select";
import { MatOptionModule } from "@angular/material/core";
// Removed ej2-gantt import to avoid TS7016
// Removed Lot, Iteration, Phase imports

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [
    FormsModule,
    NgIf,
    MatIcon,
    DatePipe,
    RouterLink,
    NgForOf,
    NgClass,
    NgStyle,
    SlicePipe,
    MatSlideToggleModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule
  ],
  templateUrl: './project-details.component.html',
  styleUrl: './project-details.component.css'
})
export class ProjectDetailsComponent {
  id!: any;
  projectData: Projet = new Projet();

  public viewMode: 'board' | 'gantt' = 'board';

  // Custom Gantt Logic
  public ganttTimeline: Date[] = [];
  public ganttMonths: { name: string, days: number }[] = [];
  public dayWidth = 40; // px
  public totalGanttWidth = 0;

  public filteredTasks: Tache[] = [];
  public selectedMonth: number = -1; // -1 for all

  // Task properties
  tasks: Tache[] = [];
  openTasks: Tache[] = [];
  inProgressTasks: Tache[] = [];
  completedTasks: Tache[] = [];

  inputProject: boolean = false;

  userIds: any[] = [];
  projectMembers: Utilisateur[] = [];
  selectedAssignee: number | null = null;
  allUsers: Utilisateur[] = [];
  selectedParticipantsIds: number[] = [];

  newTask: Tache = {
    dailyRate: 0,
    cost: 0,
    pricingModel: 'TIME_AND_MATERIAL',
    billable: false,
    comments: "",
    dateDebut: new Date(),
    dateFin: new Date(),
    description: "",
    projet: new Projet(),
    id: 0,
    membres: [],
    nom: "",
    priority: "",
    progress: 0,
    sousTaches: [],
    commentaires: [],
    status: "OPEN",
    superviser: new Utilisateur()
  };

  availableTeams: any[] = [];

  constructor(
    public tokenStorage: TokenStorageService,
    public ar: ActivatedRoute,
    private projectService: ProjectService,
    private router: Router,
    private userService: UserService,
    private todoService: TaskService,
    private matSnackBar: MatSnackBar,
    private sanitizer: DomSanitizer,
    private teamService: TeamService // Injected TeamService
  ) {
    this.ar.params.subscribe((data) => {
      this.id = data['id'];
    });
    this.getProjectData();
    this.loadTeams();
    this.loadAllUsers();
  }

  loadAllUsers() {
    this.userService.getAll().subscribe(
      (users: Utilisateur[]) => {
        this.allUsers = users;
      },
      (err) => console.error('Error loading all users', err)
    );
  }

  loadTeams() {
    this.teamService.getAll().subscribe(
      (res: any[]) => {
        // Filter out inactive teams, unless the current team is inactive (to allow seeing it)
        // But for re-assignment, we probably want only ACTIVE teams.
        this.availableTeams = res.filter(t => t.status !== 'INACTIVE');

        // Ensure the current team is in the list even if inactive (for display consistency during edit, though re-selecting it might be blocked by backend)
        // If we strictly want to CHANGE the team, showing only active ones is better.
        // Let's stick to active only for the dropdown options.
      },
      (err) => {
        console.error('Error loading teams', err);
      }
    );
  }

  // Get All Project Data
  getProjectData(id: any = this.id) {
    this.projectService.get(id).subscribe(
      (response: Projet) => {
        this.projectData = response;
        console.log('Project data:', response);
        // Assuming backend now returns tasks in the project object or we fetch them separately
        // For now, let's assume projectData.taches is populated if we added it to the model
        if (this.projectData.taches) {
          this.splitTasksByStatus(this.projectData.taches);
        } else {
          // Fallback: fetch tasks by project ID if not included
          this.todoService.getTasksByProject(this.id).subscribe(tasks => {
            this.splitTasksByStatus(tasks);
          });
        }

        // Load team members for assignment
        this.getusers();
      },
      (error) => {
        // Check if it's a permission error
        const errorMessage = error.error?.message || error.error || 'Error while trying to get Project data';

        if (errorMessage.includes("don't have permission") || errorMessage.includes("Unauthorized")) {
          this.matSnackBar.open("You don't have permission to access this project", '🔒', {
            duration: 4000,
            panelClass: ['red-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
          // Redirect back to projects page
          setTimeout(() => {
            this.router.navigate(['/Project']);
          }, 1500);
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
  }

  // Split tasks by status
  splitTasksByStatus(tasks: Tache[]) {
    this.tasks = tasks;
    this.openTasks = tasks.filter(task => task.status === 'OPEN');
    this.inProgressTasks = tasks.filter(task => task.status === 'IN_PROGRESS');
    this.completedTasks = tasks.filter(task => task.status === 'RESOLVED');
    this.filteredTasks = [...this.tasks];
    this.generateTimeline();
  }

  generateTimeline() {
    if (!this.projectData.startDate) return;

    const start = new Date(this.projectData.startDate);
    const end = this.projectData.endDate ? new Date(this.projectData.endDate) : new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);

    // Expand by 2 days on each side for padding
    const timelineStart = new Date(start);
    timelineStart.setDate(timelineStart.getDate() - 2);

    const timelineEnd = new Date(end);
    timelineEnd.setDate(timelineEnd.getDate() + 10); // Show a bit more future

    this.ganttTimeline = [];
    this.ganttMonths = [];
    let current = new Date(timelineStart);

    while (current <= timelineEnd) {
      this.ganttTimeline.push(new Date(current));

      // Month grouping
      const monthName = current.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (this.ganttMonths.length === 0 || this.ganttMonths[this.ganttMonths.length - 1].name !== monthName) {
        this.ganttMonths.push({ name: monthName, days: 1 });
      } else {
        this.ganttMonths[this.ganttMonths.length - 1].days++;
      }

      current.setDate(current.getDate() + 1);
    }

    this.totalGanttWidth = this.ganttTimeline.length * this.dayWidth;
  }

  filterByMonth(monthIndex: any) {
    this.selectedMonth = Number(monthIndex);
    if (this.selectedMonth === -1) {
      this.filteredTasks = [...this.tasks];
    } else {
      this.filteredTasks = this.tasks.filter(task => {
        const startMonth = new Date(task.dateDebut).getMonth();
        const endMonth = new Date(task.dateFin).getMonth();
        return startMonth === this.selectedMonth || endMonth === this.selectedMonth;
      });
    }
  }

  exportToExcel() {
    const role = this.tokenStorage.getRole();
    const canExport = ['ADMINISTRATEUR', 'DIRECTOR', 'MANAGER', 'FINANCIAL', 'RH'].includes(role);

    if (!canExport) {
      this.matSnackBar.open('You do not have permission to export', '❌', { duration: 3000 });
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Task ID,Task Name,Status,Start Date,End Date,Assignees\n";

    this.tasks.forEach(task => {
      const assignees = task.membres?.map(m => `${m.prenom} ${m.nom}`).join('; ') || 'N/A';
      const row = [
        task.id,
        `"${task.nom}"`,
        task.status,

        task.dateDebut,
        task.dateFin,
        `"${assignees}"`
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Project_${this.projectData.projectName}_Gantt.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    this.matSnackBar.open('Gantt data exported to CSV', '✅', { duration: 3000 });
  }

  getTaskStyle(task: Tache) {
    if (!task.dateDebut || !task.dateFin || this.ganttTimeline.length === 0) return {};

    const start = new Date(task.dateDebut);
    const end = new Date(task.dateFin);
    const timelineStart = this.ganttTimeline[0];

    const diffStart = (start.getTime() - timelineStart.getTime()) / (24 * 60 * 60 * 1000);
    const diffDuration = (end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000) + 1;

    return {
      'left': (diffStart * this.dayWidth) + 'px',
      'width': (diffDuration * this.dayWidth) + 'px'
    };
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  }

  isWeekend(date: Date): boolean {
    const day = date.getDay();
    return day === 0 || day === 6;
  }

  setViewMode(mode: 'board' | 'gantt') {
    this.viewMode = mode;
  }

  // Get users for task assignment - fetch team members + manager + director
  getusers() {
    console.log('=== GET USERS DEBUG ===');
    console.log('Project Data:', this.projectData);
    console.log('Project Team:', this.projectData?.team);

    this.projectMembers = [];

    // Check if project has a team assigned
    if (this.projectData && this.projectData.team) {
      const team = this.projectData.team;
      console.log('Team found:', team);
      console.log('Team membres:', team.membres);
      console.log('Team chef:', team.chef);
      console.log('Team director:', team.director);

      // Start with team members
      if (team.membres && team.membres.length > 0) {
        this.projectMembers = [...team.membres];
        console.log('Added team members:', this.projectMembers.length);
      } else {
        console.warn('Team has no membres array or it is empty');
      }

      // Add the project manager (chef) if exists and not already in list
      if (team.chef) {
        const managerExists = this.projectMembers.some(member => member.id === team.chef?.id);
        if (!managerExists) {
          this.projectMembers.push(team.chef);
          console.log('Added chef:', team.chef?.prenom, team.chef?.nom);
        }
      }

      // Add the director if exists and not already in list
      if (team.director) {
        const directorExists = this.projectMembers.some(member => member.id === team.director?.id);
        if (!directorExists) {
          this.projectMembers.push(team.director);
          console.log('Added director:', team.director?.prenom, team.director?.nom);
        }
      }

      console.log('FINAL projectMembers count:', this.projectMembers.length);
      console.log('FINAL projectMembers:', this.projectMembers);
    } else {
      // If project data is available but team isn't populated, try to fetch it
      console.warn('❌ NO TEAM FOUND ON PROJECT IN MEMORY, TRYING TO FETCH...');
      if (this.projectData && this.projectData.id) {
        this.projectService.get(this.projectData.id).subscribe((res: any) => {
          this.projectData = res;
          if (this.projectData.team) {
            this.getusers();
          } else {
            this.matSnackBar.open('Project has no team assigned yet.', '⚠️', { duration: 3000 });
          }
        });
      }
    }
    console.log('======================');
  }

  // Validate project status and user role before opening task creation modal
  openCreateTaskModal() {
    // Permission is enforced by the backend (team membership check).
    // Frontend only checks project status.

    const status = (this.projectData.status || '').toUpperCase();
    const hasTeam = !!(this.projectData.team && (this.projectData.team.id || (this.projectData.team as any).nom));

    console.log(`[DEBUG] Opening Task Modal - Status: ${status}, HasTeam: ${hasTeam}`);

    // Allow ACTIVE, or OPEN/CREATED if team is assigned
    const isAllowed = status === 'ACTIVE' || ((status === 'OPEN' || status === 'CREATED') && hasTeam);

    if (!isAllowed) {
      const message = this.getProjectStatusMessage(status);
      this.matSnackBar.open(message, '⚠️', {
        duration: 5000,
        panelClass: ['warning-snackbar'],
        horizontalPosition: 'right',
        verticalPosition: 'top',
      });
      return;
    }

    // If project is ACTIVE, load team members and reset form
    this.getusers();
    this.resetTaskForm();

    // Programmatically trigger the modal
    const modalElement = document.getElementById('newTaskModal');
    if (modalElement) {
      // Create new Bootstrap modal instance
      this.currentModal = new (window as any).bootstrap.Modal(modalElement, {
        backdrop: 'static',  // Don't close on backdrop click accidentally
        keyboard: true       // Allow ESC key to close
      });
      this.currentModal.show();
    }
  }

  // Get appropriate message based on project status
  getProjectStatusMessage(status: string): string {
    switch (status?.toUpperCase()) {
      case 'ON_HOLD':
        return 'The project is currently on hold and not active. Tasks cannot be created at this time.';
      case 'OPEN':
        return 'The project is not assigned to any active team. Please assign the project to a team before creating tasks.';
      case 'CLOSED':
        return 'The project is completed. No new tasks can be created.';
      case 'INACTIVE':
        return 'The project is inactive. Tasks cannot be created at this time.';
      default:
        return `The project is not active (Status: ${status}). Tasks can only be created for active projects.`;
    }
  }

  // On checkbox change for user selection
  onCheckboxChange(event: any, user: Utilisateur) {
    if (event.target.checked) {
      this.newTask.membres.push(user);
    } else {
      const index = this.newTask.membres.findIndex(u => u.id === user.id);
      if (index >= 0) {
        this.newTask.membres.splice(index, 1);
      }
    }
  }

  // Save new task
  saveTask() {
    if (this.newTask.nom !== "" && this.newTask.description !== "" && this.newTask.priority !== "" && this.newTask.dateFin) {
      this.newTask.status = "OPEN";

      // Set single assignee if selected (check for truthy value since it could be null, undefined, or empty string)
      if (this.selectedAssignee) {
        // Use loose equality (==) to handle potential string/number ID mismatches from select inputs
        const assignee = this.projectMembers.find(m => m.id == this.selectedAssignee);
        if (assignee) {
          this.newTask.membres = [assignee];
          console.log('Assigning task to:', assignee.prenom, assignee.nom);
        } else {
          console.warn('Selected assignee not found in project members:', this.selectedAssignee);
          this.newTask.membres = [];
        }
      } else {
        console.log('No assignee selected');
        this.newTask.membres = [];
      }

      if (this.selectedParticipantsIds && this.selectedParticipantsIds.length > 0) {
        // Filter out the primary assignee from the participants list to avoid redundancy
        // RESTRICTION: Only use projectMembers for participants too, as per user request
        const assigneeId = this.newTask.membres && this.newTask.membres.length > 0 ? this.newTask.membres[0].id : null;
        this.newTask.participants = this.projectMembers.filter(u => 
          u.id && 
          this.selectedParticipantsIds.includes(u.id) && 
          u.id != assigneeId
        );
      } else {
        this.newTask.participants = [];
      }

      console.log('Creating task with membres:', this.newTask.membres, 'and participants:', this.newTask.participants);

      // Pass project ID instead of phase ID
      this.todoService.CreateTask(this.id, this.newTask).subscribe(
        (res: any) => {
          console.log('Task created response:', res);
          this.matSnackBar.open('Task created successfully', '✓', {
            duration: 2000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          });

          // Close modal properly
          this.closeTaskModal();

          // Reload project data to show new task
          this.getProjectData();
        },
        (error) => {
          console.error('FULL ERROR DETAILS:', error);
          console.error('Error status:', error.status);
          console.error('Error message:', error.message);
          console.error('Error body:', error.error);
          let errorMessage = 'Error while Saving the Task';
          if (error.error && typeof error.error === 'string') {
            errorMessage = error.error;
          } else if (error.error && error.error.message) {
            errorMessage = error.error.message;
          }

          this.matSnackBar.open(errorMessage, '❌', {
            duration: 5000,
            panelClass: ['red-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
        }
      );
    } else {
      this.matSnackBar.open("Don't leave Empty fields", "Close");
    }
  }

  // Delete a task
  deleteTask(id: any) {
    if (confirm("Are you sure you want to delete this task?")) {
      this.todoService.Delete(id).subscribe(
        () => {
          this.getProjectData();
          this.matSnackBar.open('Task Deleted Successfully', '✓', {
            duration: 2000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          });
        },
        (error) => {
          this.matSnackBar.open('Error deleting task', '❌');
        }
      );
    }
  }

  // Store modal instance for proper management
  private currentModal: any = null;

  // Close the modal programmatically
  closeTaskModal() {
    if (this.currentModal) {
      this.currentModal.hide();
      this.currentModal = null;
    }
    // Also try direct modal hide as fallback
    const modalElement = document.getElementById('newTaskModal');
    if (modalElement) {
      try {
        // Try jQuery method if available
        if ((window as any).$) {
          ((window as any).$(modalElement) as any).modal('hide');
        }
        // Remove modal backdrop
        const backdrops = document.getElementsByClassName('modal-backdrop');
        while (backdrops.length > 0) {
          backdrops[0].remove();
        }
        // Remove modal-open class from body
        document.body.classList.remove('modal-open');
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
      } catch (e) {
        console.error('Error closing modal:', e);
      }
    }
    this.resetTaskForm();
  }

  // Reset task form to initial state
  resetTaskForm() {
    this.newTask = {
      comments: "",
      dateDebut: new Date(),
      dateFin: new Date(),
      description: "",
      projet: new Projet(),
      id: 0,
      membres: [],
      nom: "",
      priority: "",
      progress: 0,
      sousTaches: [],
      commentaires: [],
      status: "OPEN",
      superviser: new Utilisateur(),
      dailyRate: 0,
      cost: 0,
      pricingModel: 'TIME_AND_MATERIAL',
      billable: false
    };
    this.selectedAssignee = null;
    this.selectedParticipantsIds = [];
  }

  editProject() {
    this.inputProject = true;
  }

  updateProject() {
    const updatePayload: any = { ...this.projectData };
    delete updatePayload.taches;

    // Helper to extract YYYY-MM-DD
    const fastDate = (d: any) => {
      if (!d) return null;
      if (d instanceof Date) return d.toISOString().split('T')[0];
      if (typeof d === 'string') return d.split('T')[0];
      return d;
    };

    updatePayload.startDate = fastDate(updatePayload.startDate);
    updatePayload.endDate = fastDate(updatePayload.endDate);

    this.projectService.Update(this.id, updatePayload).subscribe(
      (res) => {
        this.projectData = res;
        this.inputProject = false;
        this.matSnackBar.open('Project updated successfully', '✅', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });
        this.getProjectData();
      },
      (err) => {
        console.error('Update project error:', err);
        const errorMsg = err.error?.message || err.error || 'Error updating project';
        this.matSnackBar.open(errorMsg, '❌', {
          duration: 3000,
          horizontalPosition: 'right',
          verticalPosition: 'top'
        });
      }
    );
  }



  // User profile pictures
  userProfilePictures: { [userId: string]: SafeUrl } = {};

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
      return '0/0';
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
