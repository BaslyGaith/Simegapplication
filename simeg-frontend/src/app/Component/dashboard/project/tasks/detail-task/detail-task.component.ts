import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from "@angular/router";
import { Utilisateur } from "../../../../../Models/utilisateur";
import { SousTache } from "../../../../../Models/sousTache";
import { Tache } from "../../../../../Models/tache";
import { TaskService } from "../../../../../Services/task.service";
import { UserService } from "../../../../../Services/user.service";
import { ProjectService } from "../../../../../Services/project.service";
import { TokenStorageService } from "../../../../../Services/token.service";
import { MatSnackBar } from "@angular/material/snack-bar";
import { FormsModule } from "@angular/forms";
import { DatePipe, NgClass, NgForOf, NgIf } from "@angular/common";
import { MatIcon } from "@angular/material/icon";
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ReactiveFormsModule } from '@angular/forms';
import { startWith, map } from 'rxjs/operators';
import { FormControl } from '@angular/forms';
import { Observable } from 'rxjs';
import { MatAutocompleteSelectedEvent, MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { TeamService } from "../../../../../Services/team.service";
import { AsyncPipe } from '@angular/common';
import { AIChatService } from "../../../../../Services/ai-chat.service";

@Component({
  selector: 'app-detail-task',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    NgIf,
    NgClass,
    MatIcon,
    NgForOf,
    DatePipe,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatChipsModule,
    AsyncPipe,
    ReactiveFormsModule
  ],
  templateUrl: './detail-task.component.html',
  styleUrl: './detail-task.component.css'
})
export class DetailTaskComponent {
  id!: any;
  todoData: Tache = new Tache();
  taskMembers: any[] = [];
  superViser!: Utilisateur;
  check: boolean = false;
  newCheck: string = '';
  editTask: boolean = false;
  projectMembers: any[] = [];
  selectedUsers: string[] = []; // Assignees (kept as array for backend compatibility but constrained to 1) 
  selectedParticipants: string[] = []; // Participants IDs



  // Assignee Search
  assigneeCtrl = new FormControl('');
  filteredAssignees!: Observable<any[]>;

  // Participant Autocomplete
  participantCtrl = new FormControl('');
  filteredParticipants!: Observable<any[]>;
  allTeams: any[] = [];
  selectedParticipantObjects: any[] = []; // For displaying chips

  currentDate = new Date(); // ... rest of existing props

  editingAssignees: boolean = false;
  editingParticipants: boolean = false;
  editingPriority: boolean = false;
  editingDueDate: boolean = false;

  isLoading: boolean = true;

  currentUser: Utilisateur = new Utilisateur();
  allUsers: any[] = [];
  editingSubtaskIndex: number = -1;
  newCommentText: string = '';
  activeTab: string = 'comments';
  previousStatus: string = '';

  // Comment Editing
  editingCommentId: number | null = null;
  editCommentText: string = '';

  // Status Change Dialog Logic
  showStatusCommentDialog: boolean = false;
  pendingStatus: string = '';
  statusComment: string = '';

  constructor(
    public ar: ActivatedRoute,
    private todosService: TaskService,
    private userService: UserService,
    private projectService: ProjectService,
    private tokenStorage: TokenStorageService,
    private matSnackBar: MatSnackBar,
    private teamService: TeamService,
    private aiChatService: AIChatService
  ) {
    this.ar.params.subscribe((data) => {
      this.id = data['id'];
      if (this.id) {
        this.loadTaskData();
      }
    });

    // Fetch current user
    const userId = this.tokenStorage.getUser();
    if (userId) {
      this.userService.get(userId).subscribe(user => {
        this.currentUser = user;
      });
    }
  }

  get formattedDueDate(): string {
    if (!this.todoData.dateFin) return '';
    try {
      const date = new Date(this.todoData.dateFin);
      if (isNaN(date.getTime())) return '';
      return date.toISOString().split('T')[0];
    } catch (e) {
      return '';
    }
  }

  set formattedDueDate(value: string) {
    if (value) {
      this.todoData.dateFin = new Date(value);
    }
  }

  loadTaskData() {
    this.isLoading = true;
    this.todosService.get(this.id).subscribe(
      (res) => {
        console.log('Task data loaded:', res);
        this.todoData = res;
        // Ensure projet is initialized
        if (!this.todoData.projet) {
          console.warn('Project missing in task data!');
          this.todoData.projet = { id: 0, projectName: 'Unknown', projectDesc: '', status: '', team: null as any, startDate: new Date(), endDate: new Date(), taches: [] } as any;
        } else {
          console.log('Project loaded:', this.todoData.projet.projectName);
        }
        // Ensure default values using user-friendly strings that match backend @JsonProperty
        if (!this.todoData.status) {
          this.todoData.status = 'OPEN';
        }
        if (!this.todoData.priority) {
          this.todoData.priority = 'MEDIUM';
        } else {
          // Normalize to upper case for consistency with select options
          this.todoData.priority = this.todoData.priority.toUpperCase();
        }

        // Initialize previousStatus
        this.previousStatus = this.todoData.status;


        this.getusers();
        this.isLoading = false;
      },
      (error) => {
        console.error('Error loading task:', error);
        this.isLoading = false;
        this.matSnackBar.open('Error loading task details', '❌', {
          duration: 2000,
          panelClass: ['red-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      }
    );
  }
  //Make a Sub-Task as Done
  markSubTaskAsDone() {
    this.todoData.status = 'RESOLVED';
    this.todosService.Update(null, this.todoData).subscribe(
      (res: any) => {
        this.todoData = res;
      },
      () => {
        this.matSnackBar.open(
          'Error while Updating Task Please try again',
          '❌',
          {
            duration: 2000,
            panelClass: ['red-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          }
        );
      }
    );
  }

  // All Updates on the checklist
  changechecklist(i: any) {

    this.todoData.sousTaches[i].checked = !this.todoData.sousTaches[i].checked; // Toggle check
    this.todoData.status == 'OPEN'
      ? (this.todoData.status = 'IN_PROGRESS')
      : null;
    this.todosService.Update(null, this.todoData).subscribe(
      (res: any) => {
        this.todoData = res;
      },
      () => {
        this.matSnackBar.open('Error while Updating Task', '❌', {
          duration: 2000,
          panelClass: ['red-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      }
    );
  }
  // Delete Sub-Task
  deleteCheck(i: any) {
    if (confirm("Are you sure you want to delete this subtask ??")) {
      this.todoData.sousTaches.splice(i, 1);
      this.todosService.Update(null, this.todoData).subscribe(
        (res: any) => {
          this.todoData = res;
        },
        () => {
          this.matSnackBar.open('Error while Deleting Sub-Task', '❌', {
            duration: 2000,
            panelClass: ['red-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
        }
      );
    }
  }
  // Switch Editing Mode
  switchCheck() {
    this.check = !this.check;
  }
  // Add new Sub-Task
  addCheck() {
    if (this.newCheck != "") {
      const newSubTask: SousTache = {
        id: 0, // Backend will generate ID
        text: this.newCheck,
        checked: false,
        updatedAt: new Date(),
        user: this.currentUser
      };

      if (!this.todoData.sousTaches) {
        this.todoData.sousTaches = [];
      }
      this.todoData.sousTaches.push(newSubTask);



      this.todosService.Update(null, this.todoData).subscribe(
        (res: any) => {
          this.todoData = res;
          this.switchCheck();
          this.matSnackBar.open('new Sub-Task created', '✅', {
            duration: 2000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
        },
        () => {
          this.matSnackBar.open('Error while adding new Sub-Task', '❌', {
            duration: 2000,
            panelClass: ['red-snackbar'],
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
        }
      );
      this.newCheck = '';
    } else {
      this.matSnackBar.open(
        'Please enter a valid Sub-Task',
        '❌',
      )
    }
  }

  // Edit Subtask
  startEditSubtask(index: number) {
    this.editingSubtaskIndex = index;
  }

  saveSubtask(index: number) {
    this.editingSubtaskIndex = -1;
    this.todosService.Update(null, this.todoData).subscribe(
      (res: any) => {
        this.todoData = res;
        this.matSnackBar.open('Subtask updated', '✅', {
          duration: 2000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      },
      () => {
        this.matSnackBar.open('Error updating subtask', '❌', {
          duration: 2000,
          panelClass: ['red-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      }
    );
  }

  cancelEditSubtask() {
    this.editingSubtaskIndex = -1;
    // Reload data to revert changes if needed
    this.todosService.get(this.id).subscribe((res) => {
      this.todoData = res;
    });
  }

  displayUser(user: any): string {
    return user && user.prenom ? `${user.prenom} ${user.nom}` : '';
  }

  // Get Users Related to the current task
  getusers() {
    if (this.todoData.superviser && this.todoData.superviser.id) {
      this.userService.get(this.todoData.superviser.id).subscribe(
        (res: Utilisateur) => {
          this.superViser = res;
        },
        (error) => {
          console.error('Error fetching supervisor:', error);
        }
      );
    }

    // Properly initialize taskMembers from the loaded task data
    if (this.todoData.membres && Array.isArray(this.todoData.membres)) {
      this.taskMembers = this.todoData.membres;
      console.log('Task members loaded:', this.taskMembers);
    } else {
      this.taskMembers = [];
      console.log('No task members found in response');
    }
  }

  // Function detect the changes on the Sub-task
  onCheckboxChange(event: any, user: any) {
    if (event.target.checked) {
      this.selectedUsers.push(user.id.toString());
    } else {
      const index = this.selectedUsers.indexOf(user.id.toString());
      if (index >= 0) {
        this.selectedUsers.splice(index, 1);
      }
    }
  }

  onParticipantCheckboxChange(event: any, user: any) {
    if (event.target.checked) {
      this.selectedParticipants.push(user.id.toString());
    } else {
      const index = this.selectedParticipants.indexOf(user.id.toString());
      if (index >= 0) {
        this.selectedParticipants.splice(index, 1);
      }
    }
  }

  // ... (other methods)

  //Get all Team Members so users can reassign the task
  getMembers() {
    this.projectMembers = [];

    // Local helper to populate the members list
    const populateFromTeam = (team: any) => {
      // Add all team members
      if (team.membres && team.membres.length > 0) {
        this.projectMembers = [...team.membres];
      }

      // Add the manager if exists and not already in list
      const chef = team.chef;
      if (chef) {
        const managerExists = this.projectMembers.some(m => m.id === chef.id);
        if (!managerExists) {
          this.projectMembers.push(chef);
        }
      }

      // Add the director if exists and not already in list
      const director = team.director;
      if (director) {
        const directorExists = this.projectMembers.some(m => m.id === director.id);
        if (!directorExists) {
          this.projectMembers.push(director);
        }
      }

      // Pre-select current assignees
      this.selectedUsers = Array.isArray(this.taskMembers)
        ? this.taskMembers.filter(m => m && m.id).map(m => m.id.toString())
        : [];

      // Pre-select current participants
      if (this.todoData.participants) {
        this.selectedParticipants = this.todoData.participants
          .map(m => m.id ? m.id.toString() : '')
          .filter(id => id !== '');
      } else {
        this.selectedParticipants = [];
      }

      console.log('Available team members:', this.projectMembers);
    };

    // Check if we already have the team
    if (this.todoData.projet && this.todoData.projet.team) {
      console.log('Using project team from memory:', this.todoData.projet.team);
      populateFromTeam(this.todoData.projet.team);
    }
    // If not, but we have a project ID, fetch the full project
    else if (this.todoData.projet && this.todoData.projet.id) {
      console.log('Project team missing, fetching project:', this.todoData.projet.id);
      this.projectService.get(this.todoData.projet.id).subscribe({
        next: (project: any) => {
          if (project && project.team) {
            // Update our local project reference
            this.todoData.projet = project;
            populateFromTeam(project.team);
          } else {
            this.matSnackBar.open('This project does not have a team assigned yet.', '⚠️', {
              duration: 3000,
              horizontalPosition: 'right',
              verticalPosition: 'top',
            });
          }
        },
        error: (err) => {
          console.error('Error fetching project details:', err);
          this.matSnackBar.open('Failed to load project team details', '❌', {
            duration: 3000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
          });
        }
      });
    } else {
      this.matSnackBar.open('Project information not available', '⚠️', {
        duration: 2000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
      });
    }
  }

  // Assignee Editing
  toggleAssigneeEdit() {
    this.editingAssignees = true;
    this.getMembers(); // Ensure list is loaded
    // Initialize the filteredAssignees observable
    this.setupParticipantFilter();
  }

  cancelAssigneeEdit() {
    this.editingAssignees = false;
    this.selectedUsers = this.taskMembers.map(m => m.id ? m.id.toString() : '').filter(id => id !== '');
  }

  saveAssignees() {
    console.log('=== SAVE ASSIGNEES DEBUG ===');
    console.log('Selected IDs:', this.selectedUsers);
    console.log('Available project members:', this.projectMembers.length);

    if (this.projectMembers.length === 0) {
      console.warn('Cannot save: projectMembers list is empty!');
      // Re-fetch members and wait
      this.getMembers();
      this.matSnackBar.open('Loading team members, please try again in a moment', '⏳', { duration: 2000 });
      return;
    }

    // Update todoData.membres based on selectedUsers
    const newMembres = this.projectMembers.filter(m =>
      this.selectedUsers.some(id => id == m.id)
    );

    if (newMembres.length === 0 && this.selectedUsers.length > 0) {
      console.error('Mismatch: Selected IDs found no matches in projectMembers!');
      this.matSnackBar.open('Selected user is not in the project team', '❌', { duration: 3000 });
      return;
    }

    this.todoData.membres = newMembres;
    console.log('New membres to save:', this.todoData.membres);

    this.todosService.Update(null, this.todoData).subscribe(
      (res: any) => {
        console.log('Update success. Response:', res);
        this.todoData = res;
        this.taskMembers = res.membres || [];
        this.editingAssignees = false;
        this.matSnackBar.open('Assignees updated', '✅', { duration: 2000 });
      },
      (error) => {
        console.error('Update failed:', error);
        this.matSnackBar.open('Error updating assignees', '❌', { duration: 2000 });
      }
    );
  }

  // Get All Users and Teams for Participant Selection
  getAllUsers() {
    if (this.allUsers.length === 0) {
      this.userService.getAll().subscribe(
        (res: any) => {
          this.allUsers = res;
          this.setupParticipantFilter();
          this.getAllTeams(); // Also fetch teams
        },
        (error) => {
          console.error('Error fetching all users:', error);
          this.matSnackBar.open('Error fetching users list', '❌', { duration: 2000 });
        }
      );
    } else {
      this.setupParticipantFilter();
      this.getAllTeams();
    }
  }

  getAllTeams() {
    if (this.allTeams.length === 0) {
      this.teamService.getAll().subscribe(
        (res: any) => {
          this.allTeams = res;
          // Refresh filter to include teams
          this.participantCtrl.setValue(this.participantCtrl.value);
        },
        (error) => {
          console.error('Error fetching teams:', error);
        }
      );
    }
  }

  setupParticipantFilter() {
    // Initialize filteredParticipants
    this.filteredParticipants = this.participantCtrl.valueChanges.pipe(
      startWith(''),
      map((search: string | null) => this.filterParticipants(search))
    );

    // Initialize filteredAssignees
    this.filteredAssignees = this.assigneeCtrl.valueChanges.pipe(
      startWith(''),
      map((search: string | null) => this.filterAssignees(search))
    );
  }

  filterAssignees(search: string | null): any[] {
    const filterValue = (search || '').toLowerCase();
    // Filter project members first, or all users if needed (usually assignees must be in project team, but let's allow search if that was the intent)
    // Assuming assignees strictly come from Project Members for now as per getMembers logic
    return this.projectMembers.filter(user =>
      (user.prenom + ' ' + user.nom).toLowerCase().includes(filterValue) ||
      user.email?.toLowerCase().includes(filterValue)
    );
  }

  filterParticipants(search: string | null): any[] {
    const filterValue = (search || '').toLowerCase();
    const sourceList = this.allUsers.length > 0 ? this.allUsers : this.projectMembers;
    return sourceList.filter(user =>
      (user.prenom + ' ' + user.nom).toLowerCase().includes(filterValue) ||
      user.email?.toLowerCase().includes(filterValue)
    ).map(u => ({ ...u, type: 'USER', displayText: u.prenom + ' ' + u.nom }));
  }

  // Assignee Selection from Autocomplete
  selectAssignee(event: MatAutocompleteSelectedEvent): void {
    const selectedUser = event.option.value;

    // Strict Single Assignment
    this.selectedUsers = [selectedUser.id.toString()];

    // Automatically save since it's a single selection
    this.saveAssignees();

    // Clear search input to avoid [object Object] and allow new searches if needed
    this.assigneeCtrl.clearValidators();
    this.assigneeCtrl.setErrors(null);
    this.assigneeCtrl.setValue('');
  }

  addParticipant(event: MatAutocompleteSelectedEvent): void {
    const selectedItem = event.option.value;

    if (selectedItem.type === 'TEAM') {
      // Add all team members
      if (selectedItem.membres) {
        let addedCount = 0;
        selectedItem.membres.forEach((member: any) => {
          if (!this.selectedParticipants.includes(member.id.toString())) {
            this.selectedParticipants.push(member.id.toString());
            addedCount++;
          }
        });
        if (addedCount > 0) {
          this.matSnackBar.open(`Added ${addedCount} members from ${selectedItem.nom}`, '✅', { duration: 2000 });
        } else {
          this.matSnackBar.open(`All members of ${selectedItem.nom} are already added`, '⚠️', { duration: 2000 });
        }
      }
    } else {
      // Add User
      if (!this.selectedParticipants.includes(selectedItem.id.toString())) {
        this.selectedParticipants.push(selectedItem.id.toString());
      }
    }

    this.participantCtrl.setValue('');
  }

  removeParticipant(userId: string): void {
    const index = this.selectedParticipants.indexOf(userId);

    if (index >= 0) {
      this.selectedParticipants.splice(index, 1);
    }
  }

  // Participant Editing
  toggleParticipantEdit() {
    this.editingParticipants = true;
    this.getMembers();  // populate projectMembers from project team
    this.getAllUsers();  // fetch all users as fallback
  }

  cancelParticipantEdit() {
    this.editingParticipants = false;
    if (this.todoData.participants) {
      this.selectedParticipants = this.todoData.participants
        .map(m => m.id ? m.id.toString() : '')
        .filter(id => id !== '');
    } else {
      this.selectedParticipants = [];
    }
  }

  saveParticipants() {
    const sourceList = this.allUsers.length > 0 ? this.allUsers : this.projectMembers;
    // Exclude current assignees (membres) from participants list
    const assigneeIds = this.todoData.membres ? this.todoData.membres.map(m => m.id) : [];

    this.todoData.participants = sourceList.filter(m =>
      this.selectedParticipants.some(id => id == m.id) && !assigneeIds.includes(m.id)
    );

    this.todosService.Update(null, this.todoData).subscribe(
      (res: any) => {
        this.todoData = res;
        this.editingParticipants = false;
        this.matSnackBar.open('Participants updated', '✅', { duration: 2000 });
      },
      () => {
        this.matSnackBar.open('Error updating participants', '❌', { duration: 2000 });
      }
    );
  }

  // Priority Editing
  togglePriorityEdit() {
    this.editingPriority = true;
  }

  cancelPriorityEdit() {
    this.editingPriority = false;
    // Revert if needed
    this.loadTaskData();
  }

  savePriority() {
    this.updatePriority();
    this.editingPriority = false;
  }

  // Due Date Editing
  toggleDueDateEdit() {
    this.editingDueDate = true;
  }

  cancelDueDateEdit() {
    this.editingDueDate = false;
    // Revert if needed
    this.loadTaskData();
  }

  saveDueDate() {
    this.updateDueDate();
    this.editingDueDate = false;
  }

  updateDueDate() {
    this.isLoading = true;
    this.todosService.Update(null, this.todoData).subscribe(
      (res: any) => {
        this.todoData = res;
        this.isLoading = false;
        this.matSnackBar.open('Due date updated successfully', '✅', {
          duration: 2000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      },
      (error) => {
        this.isLoading = false;
        this.matSnackBar.open('Error while updating due date', '❌', {
          duration: 2000,
          panelClass: ['red-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      }
    );
  }

  // Permission Check - Admins, Supervisors, Creators, or Assignees can change status
  get canChangeStatus(): boolean {
    if (!this.currentUser || !this.currentUser.id) return false;

    // Manager/Director/Admin override
    if (this.checkIfManagerOrDirector()) return true;

    // Creator check
    if (this.todoData.createdBy && this.todoData.createdBy.id === this.currentUser.id) return true;

    // Assignees check
    if (this.todoData.membres && this.todoData.membres.some(m => m.id === this.currentUser.id)) {
      return true;
    }

    // Task Superviser check
    if (this.todoData.superviser && this.todoData.superviser.id === this.currentUser.id) {
      return true;
    }

    return false;
  }

  // Permission Check - Admins, Supervisors, Creators, or Assignees can change priority
  get canChangePriority(): boolean {
    if (!this.currentUser || !this.currentUser.id) return false;

    // Manager/Director/Admin override
    if (this.checkIfManagerOrDirector()) return true;

    // Creator check
    if (this.todoData.createdBy && this.todoData.createdBy.id === this.currentUser.id) return true;

    // Assignees check
    if (this.todoData.membres && this.todoData.membres.some(m => m.id === this.currentUser.id)) {
      return true;
    }

    // Task Superviser check
    if (this.todoData.superviser && this.todoData.superviser.id === this.currentUser.id) {
      return true;
    }

    return false;
  }

  // Permission Check - Admins, Supervisors, Creators, or Assignees can edit task details (assignees, participants)
  get canEditTask(): boolean {
    if (!this.currentUser || !this.currentUser.id) return false;

    // Manager/Director/Admin override
    if (this.checkIfManagerOrDirector()) return true;

    // Creator check
    if (this.todoData.createdBy && this.todoData.createdBy.id === this.currentUser.id) return true;

    // Assignees check (Current Assignees can reassign)
    if (this.todoData.membres && this.todoData.membres.some(m => m.id === this.currentUser.id)) {
      return true;
    }

    // Task Superviser check
    if (this.todoData.superviser && this.todoData.superviser.id === this.currentUser.id) {
      return true;
    }

    // NEW: Allow any team member of the project to edit (to assign or claim tasks)
    if (this.todoData.projet && this.todoData.projet.team) {
      const team = this.todoData.projet.team;
      const currentId = this.currentUser.id;
      const isTeamMember = team.membres && team.membres.some((m: any) => m.id === currentId);
      if (isTeamMember) return true;
    }

    return false;
  }

  // Helper to get user object for chips display
  getUserById(userId: string): any {
    return this.allUsers.find(u => u.id.toString() === userId) || this.projectMembers.find(u => u.id.toString() === userId) || { prenom: 'Unknown', nom: '' };
  }

  // Update Task
  EditTask() {
    if (this.editTask == false) {
      this.editTask = true;
      this.getMembers();
    } else {
      if (this.todoData.nom != "" && this.todoData.description != "") {
        // Convert selected user IDs to user objects for Assignees
        this.todoData.membres = this.projectMembers.filter(m =>
          this.selectedUsers.includes(m.id.toString())
        );

        // Convert selected user IDs to user objects for Participants
        this.todoData.participants = this.projectMembers.filter(m =>
          this.selectedParticipants.includes(m.id.toString())
        );

        this.todosService.Update(null, this.todoData).subscribe(
          (res: any) => {
            this.todoData = res;
            this.taskMembers = res.membres || [];
            this.editTask = false;
            this.matSnackBar.open('Task updated successfully', '✅', {
              duration: 2000,
              horizontalPosition: 'right',
              verticalPosition: 'top',
            });
          },
          () => {
            this.matSnackBar.open('Error while Updating Tasks', '❌', {
              duration: 2000,
              panelClass: ['red-snackbar'],
              horizontalPosition: 'right',
              verticalPosition: 'top',
            });
          }
        );
      }
    }
  }

  // Update task priority
  updatePriority() {
    this.isLoading = true;
    this.todosService.Update(null, this.todoData).subscribe(
      (res: any) => {
        this.todoData = res;
        this.isLoading = false;
        this.matSnackBar.open('Priority updated successfully', '✅', {
          duration: 2000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      },
      (error) => {
        this.isLoading = false;
        this.matSnackBar.open('Error while Updating Priority', '❌', {
          duration: 2000,
          panelClass: ['red-snackbar'],
          horizontalPosition: 'right',
          verticalPosition: 'top',
        });
      }
    );
  }

  //View CheckList Infos
  viewInfo(item: SousTache) {
    const userName = item.user ? (item.user.prenom + ' ' + item.user.nom) : 'Unknown';
    const status = (item as any).checked || (item as any).isChecked ? 'Completed' : 'Pending';
    this.matSnackBar.open(
      `Subtask: ${item.text} | Status: ${status} | Assigned to: ${userName}`,
      'OK',
      {
        duration: 5000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
      }
    );
  }

  // Update task status
  // Handle Status Change with Mandatory Comment
  onStatusChange(target: any) {
    const newStatus = target.value;
    console.log('Status change requested to:', newStatus);

    // Check if status actually changed
    if (newStatus === this.previousStatus) return;

    this.pendingStatus = newStatus;
    this.statusComment = '';
    this.showStatusCommentDialog = true;
  }

  confirmStatusChange() {
    if (!this.statusComment || this.statusComment.trim().length < 3) {
      this.matSnackBar.open('Comment is required for status change (min 3 chars)', '⚠️', {
        duration: 3000,
        panelClass: ['red-snackbar'],
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });
      return;
    }



    this.isLoading = true;
    this.showStatusCommentDialog = false;

    // 1. Add Comment
    if (this.currentUser && this.currentUser.id) {
      this.todosService.addComment(this.todoData.id, this.statusComment, this.currentUser.id).subscribe(
        (commentRes: any) => {
          // Add to local list
          if (!this.todoData.commentaires) this.todoData.commentaires = [];
          this.todoData.commentaires.unshift(commentRes);

          // Update Status Locally
          const oldStatus = this.todoData.status;
          this.todoData.status = this.pendingStatus as any;

          // 2. Update Task Status (Actually save the task)
          this.todosService.Update(null, this.todoData).subscribe(
            (res: any) => {
              console.log('Task updated response:', res);
              this.todoData = res;
              this.previousStatus = res.status;
              this.isLoading = false;
              this.matSnackBar.open(`Status updated to ${this.formatStatus(this.todoData.status)}`, '✅', { duration: 2000 });
            },
            (error: any) => {
              this.isLoading = false;
              this.todoData.status = oldStatus; // Revert on error
              let msg = 'Error updating status';
              if (error.error && typeof error.error === 'string') {
                msg = error.error;
              } else if (error.error && error.error.message) {
                msg = error.error.message;
              } else if (error.message) {
                msg = error.message;
              }
              this.matSnackBar.open(msg, '❌', { duration: 4000 });
            }
          );
        },
        (error: any) => {
          this.isLoading = false;
          let msg = 'Error posting comment. Status change aborted.';
          if (error.error && typeof error.error === 'string') {
            msg = error.error;
          } else if (error.error && error.error.message) {
            msg = error.error.message;
          } else if (error.message) {
            msg = error.message;
          }
          this.matSnackBar.open(msg, '❌', { duration: 4000 });
          // Revert select dropdown
          setTimeout(() => {
            this.todoData.status = this.previousStatus as any;
          });
        }
      );
    } else {
      this.isLoading = false;
      this.matSnackBar.open('User not logged in. Cannot update status.', '❌', { duration: 2000 });
      setTimeout(() => {
        this.todoData.status = this.previousStatus as any;
      });
    }
  }

  cancelStatusChange() {
    this.showStatusCommentDialog = false;
    // Revert the select dropdown to previous status
    // We need to trigger change detection or just reset the model
    setTimeout(() => {
      this.todoData.status = this.previousStatus as any;
    });
  }

  getPriorityIcon(): string {
    const p = (this.todoData.priority || 'medium').toLowerCase();
    if (p === 'high' || p === 'urgent') return 'priority_high';
    if (p === 'low') return 'low_priority';
    return 'drag_handle';
  }



  scrollToHistory() {
    this.activeTab = 'history';
    const el = document.querySelector('.activity-feed');
    el?.scrollIntoView({ behavior: 'smooth' });
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }
  // Add Comment
  addComment() {
    if (!this.newCommentText.trim()) return;

    if (!this.currentUser || !this.currentUser.id) {
      this.matSnackBar.open('You must be logged in to comment', '❌', { duration: 3000 });
      return;
    }

    this.todosService.addComment(this.todoData.id, this.newCommentText, this.currentUser.id!).subscribe(
      (res: any) => {
        if (!this.todoData.commentaires) this.todoData.commentaires = [];
        // Add new comment to top of list (assuming desc order) or bottom
        this.todoData.commentaires.unshift(res);
        this.newCommentText = '';
        this.matSnackBar.open('Comment added', '✅', { duration: 2000 });
      },
      (error) => {
        console.error('Error adding comment:', error);
        this.matSnackBar.open('Error adding comment', '❌', { duration: 2000 });
      }
    );
  }
  // History Icon Helper
  getHistoryIcon(description: string): string {
    if (!description) return 'edit';
    const desc = description.toLowerCase();
    if (desc.includes('status')) return 'sync_alt';
    if (desc.includes('assignee') || desc.includes('assign')) return 'person_add';
    if (desc.includes('participant')) return 'group_add';
    if (desc.includes('comment')) return 'chat_bubble_outline';
    if (desc.includes('priority')) return 'flag';
    if (desc.includes('description') || desc.includes('name')) return 'edit_note';
    if (desc.includes('created')) return 'add_circle_outline';
    return 'info'; // Default
  }

  // Comment Actions
  startEditComment(comment: any) {
    console.log('Edit comment clicked. ID:', comment.id);
    this.editingCommentId = comment.id;
    this.editCommentText = comment.text;
  }

  cancelEditComment() {
    this.editingCommentId = null;
    this.editCommentText = '';
  }

  saveComment(comment: any) {
    if (!this.editCommentText.trim()) return;

    this.todosService.updateComment(this.todoData.id, comment.id, this.editCommentText).subscribe(
      (res: any) => {
        comment.text = res.text;
        comment.createdAt = res.createdAt;
        this.editingCommentId = null;
        this.editCommentText = '';
        this.matSnackBar.open('Comment updated', '✅', { duration: 2000 });
      },
      (error) => {
        console.error('Error updating comment:', error);
        this.matSnackBar.open('Error updating comment', '❌', { duration: 2000 });
      }
    );
  }

  deleteComment(commentId: number) {
    if (confirm('Are you sure you want to delete this comment?')) {
      this.todosService.deleteComment(this.todoData.id, commentId).subscribe(
        () => {
          this.todoData.commentaires = this.todoData.commentaires.filter(c => c.id !== commentId);
          this.matSnackBar.open('Comment deleted', '✅', { duration: 2000 });
        },
        (error) => {
          console.error('Error deleting comment:', error);
          this.matSnackBar.open('Error deleting comment', '❌', { duration: 2000 });
        }
      );
    }
  }

  checkIfManagerOrDirector(): boolean {
    if (!this.currentUser || !this.currentUser.id || !this.todoData.projet) return false;

    // Admin override
    const role = this.tokenStorage.getRole();
    if (role === 'ADMINISTRATEUR') return true;

    // Check project team hierarchy
    const project = this.todoData.projet;
    if (project.team) {
      const team = project.team;
      const currentId = this.currentUser.id;

      const isChef = team.chef && team.chef.id === currentId;
      const isDirector = team.director && team.director.id === currentId;

      return !!(isChef || isDirector);
    }

    return false;
  }

  formatStatus(status: string | undefined): string {
    if (!status) return 'Unknown';
    const s = status.toUpperCase();
    if (s === 'OPEN') return 'To Do';
    if (s === 'IN_PROGRESS') return 'In Progress';
    if (s === 'RESOLVED') return 'Resolved';
    return status;
  }
}
