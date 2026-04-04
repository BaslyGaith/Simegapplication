import { Component, OnInit } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { MatIcon } from "@angular/material/icon";
import { Utilisateur } from "../../../Models/utilisateur";
import { UserService } from "../../../Services/user.service";
import { TokenStorageService } from "../../../Services/token.service";
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { NotificationService } from "../../../Services/notification.service";

@Component({
  selector: 'app-utilisateur',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    MatIcon,
    MatSnackBarModule,
    MatProgressBarModule
  ],
  templateUrl: './utilisateur.component.html',
  styleUrls: ['./utilisateur.component.css']
})
export class UtilisateurComponent implements OnInit {
  listUsers: Utilisateur[] = [];
  filteredUsers: Utilisateur[] = [];
  selectedUser: Utilisateur = new Utilisateur();
  newUser: Utilisateur = new Utilisateur();
  currentUserRole: string | null = null;

  // View mode
  viewMode: 'table' | 'cards' = 'table';

  // Stats
  totalUsers: number = 0;
  activeUsers: number = 0;
  inactiveUsers: number = 0;
  userTypes: { type: string, count: number, icon: string, color: string }[] = [];

  // Filters
  searchTerm: string = '';
  filterRole: string = '';
  filterStatus: string = '';

  // Modals
  showAddModal: boolean = false;
  showEditModal: boolean = false;

  // Role options
  roleOptions = [
    { value: 'ADMINISTRATEUR', label: 'Administrator', icon: 'admin_panel_settings' },
    { value: 'RH', label: 'Human Resources', icon: 'people' },
    { value: 'DIRECTOR', label: 'Director', icon: 'business' },
    { value: 'MANAGER', label: 'Manager', icon: 'supervisor_account' },
    { value: 'EMPLOYE', label: 'Employee', icon: 'person' },
    { value: 'FINANCIAL', label: 'Financial', icon: 'account_balance' }
  ];

  constructor(
    private userService: UserService,
    private tokenStorage: TokenStorageService,
    private snackBar: MatSnackBar,
    private notificationService: NotificationService
  ) {
    this.currentUserRole = this.tokenStorage.getRole();
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.userService.getAll().subscribe({
      next: (data: Utilisateur[]) => {
        this.listUsers = data;
        this.filteredUsers = data;
        this.calculateStatistics();
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.showError('Failed to load users');
      }
    });
  }

  calculateStatistics(): void {
    this.totalUsers = this.listUsers.length;
    this.activeUsers = this.listUsers.filter(user => user.status === true).length;
    this.inactiveUsers = this.totalUsers - this.activeUsers;

    // Calculate users by role with icons and colors
    const roleConfig: { [key: string]: { icon: string, color: string } } = {
      'ADMINISTRATEUR': { icon: 'admin_panel_settings', color: '#ef4444' },
      'RH': { icon: 'people', color: '#3b82f6' },
      'DIRECTOR': { icon: 'business', color: '#8b5cf6' },
      'MANAGER': { icon: 'supervisor_account', color: '#10b981' },
      'EMPLOYE': { icon: 'person', color: '#f59e0b' },
      'FINANCIAL': { icon: 'account_balance', color: '#06b6d4' }
    };

    const userTypesMap = new Map<string, number>();
    this.listUsers.forEach(user => {
      const type = user.type || 'UNKNOWN';
      const count = userTypesMap.get(type) || 0;
      userTypesMap.set(type, count + 1);
    });

    this.userTypes = Array.from(userTypesMap).map(([type, count]) => ({
      type,
      count,
      icon: roleConfig[type]?.icon || 'person',
      color: roleConfig[type]?.color || '#64748b'
    }));
  }

  filterUsers(): void {
    this.filteredUsers = this.listUsers.filter(user => {
      const matchesSearch = !this.searchTerm ||
        user.nom?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.prenom?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesRole = !this.filterRole || user.type === this.filterRole;
      const matchesStatus = !this.filterStatus ||
        (this.filterStatus === 'active' && user.status) ||
        (this.filterStatus === 'inactive' && !user.status);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.filterRole = '';
    this.filterStatus = '';
    this.filteredUsers = this.listUsers;
  }

  exportToCSV(): void {
    if (this.filteredUsers.length === 0) {
      this.showError('No data to export');
      return;
    }

    const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Role', 'Position', 'Department', 'Status'];
    const csvData = this.filteredUsers.map(user => [
      user.id,
      user.prenom,
      user.nom,
      user.email,
      this.getRoleLabel(user.type),
      user.poste || '-',
      user.departement || '-',
      user.status ? 'Active' : 'Inactive'
    ]);

    let csvContent = "data:text/csv;charset=utf-8,"
      + headers.join(",") + "\n"
      + csvData.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const fileName = `SIMEG_Users_${new Date().toISOString().split('T')[0]}.csv`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    this.showSuccess('Export started successfully');
  }

  // CRUD Operations
  openAddModal(): void {
    this.newUser = new Utilisateur();
    this.newUser.status = true;
    this.newUser.departement = 'VERMEG Group'; // Default Department
    this.showAddModal = true;
  }

  closeAddModal(): void {
    this.showAddModal = false;
    this.newUser = new Utilisateur();
  }

  addNewUser(): void {
    if (!this.validateUser(this.newUser)) return;

    this.userService.Create(this.newUser).subscribe({
      next: () => {
        this.showSuccess('User created successfully');
        this.closeAddModal();
        this.loadUsers();
      },
      error: (error) => {
        console.error('Error creating user:', error);
        this.showError('Failed to create user');
      }
    });
  }

  openEditModal(user: Utilisateur): void {
    if (!user.id) return;
    // Fetch fresh user data from backend to avoid stale data
    this.userService.get(user.id).subscribe({
      next: (freshUser) => {
        this.selectedUser = { ...freshUser };
        // Don't override with default - show actual value (even if empty)
        this.showEditModal = true;
      },
      error: (error) => {
        console.error('Error fetching user:', error);
        // Fallback to cached data if fetch fails
        this.selectedUser = { ...user };
        this.showEditModal = true;
      }
    });
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.selectedUser = new Utilisateur();
  }

  saveChanges(): void {
    if (!this.validateUser(this.selectedUser)) return;
    if (!this.selectedUser.id) return;

    this.userService.Update(this.selectedUser.id, this.selectedUser).subscribe({
      next: () => {
        this.showSuccess('User updated successfully');
        this.closeEditModal();
        this.loadUsers();
      },
      error: (error) => {
        console.error('Error updating user:', error);
        this.showError('Failed to update user');
      }
    });
  }

  toggleStatus(user: Utilisateur): void {
    if (!user.id) return;

    // Add confirmation for deactivation
    if (user.status && !confirm('Êtes-vous sûr de vouloir désactiver ce compte ?')) {
      return;
    }

    const updatedUser = { ...user, status: !user.status };
    this.userService.Update(user.id, updatedUser).subscribe({
      next: () => {
        this.showSuccess(`Utilisateur ${updatedUser.status ? 'activé' : 'désactivé'} avec succès`);
        this.notificationService.triggerRefresh();
        this.loadUsers();
      },
      error: (error) => {
        console.error('Error updating status:', error);
        this.showError('Échec de la mise à jour du statut');
      }
    });
  }

  // Utilities
  validateUser(user: Utilisateur): boolean {
    if (!user.email || !user.nom || !user.prenom) {
      this.showError('Please fill in all required fields');
      return false;
    }
    if (user.email && !this.isValidEmail(user.email)) {
      this.showError('Please enter a valid email address');
      return false;
    }
    return true;
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  deleteUser(id: number | undefined): void {
    if (id === undefined) return;
    if (!confirm('Are you sure you want to delete this user?')) return;

    this.userService.Delete(id).subscribe({
      next: () => {
        this.showSuccess('User deleted successfully');
        this.loadUsers();
      },
      error: (error) => {
        console.error('Error deleting user:', error);
        this.showError('Failed to delete user');
      }
    });
  }

  // ... (lines 224-255 unchanged)

  getRoleLabel(type: string | undefined): string {
    if (!type) return 'Unknown';
    const role = this.roleOptions.find(r => r.value === type);
    return role ? role.label : type;
  }

  getRoleIcon(type: string | undefined): string {
    if (!type) return 'person';
    const role = this.roleOptions.find(r => r.value === type);
    return role ? role.icon : 'person';
  }

  getInitials(user: Utilisateur): string {
    return `${user.prenom?.charAt(0) || ''}${user.nom?.charAt(0) || ''}`.toUpperCase();
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, '✓', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, '✗', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    });
  }
}