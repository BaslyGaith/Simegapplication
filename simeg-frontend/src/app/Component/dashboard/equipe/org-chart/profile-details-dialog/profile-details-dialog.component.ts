import { Component, Inject, OnInit } from '@angular/core';
// Rebuild trigger
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { OrgChartNode } from '../../../../../Models/utilisateur';
import { OrgChartService } from '../../../../../Services/orgchart.service';
import { AddSubordinateDialogComponent } from '../add-subordinate-dialog/add-subordinate-dialog.component';

import { Router } from '@angular/router';
import { ChatsService } from '../../../../../Services/chats.service';

import { FormsModule } from '@angular/forms';
import { UserService } from '../../../../../Services/user.service';
import { TokenStorageService } from '../../../../../Services/token.service';
import { PresenceService } from '../../../../../Services/presence.service';

@Component({
  selector: 'app-profile-details-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatTabsModule, FormsModule],
  templateUrl: './profile-details-dialog.component.html',
  styleUrl: './profile-details-dialog.component.css'
})
export class ProfileDetailsDialogComponent implements OnInit {
  currentUser: OrgChartNode;
  ancestors: OrgChartNode[] = [];
  subordinates: OrgChartNode[] = [];
  hierarchyHistory: any[] = [];
  loading: boolean = false;

  // Default active tab
  activeTab: number = 0; // 0: Overview, 1: Organization

  isAdmin: boolean = false;

  // New Property
  fetchedPresence: any = null;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { user: OrgChartNode },
    private orgChartService: OrgChartService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<ProfileDetailsDialogComponent>,
    private router: Router,
    private chatsService: ChatsService,
    private tokenService: TokenStorageService,
    private presenceService: PresenceService, // Inject PresenceService
    private userService: UserService // Inject UserService
  ) {
    this.currentUser = data.user;
  }

  ngOnInit(): void {
    this.loadHierarchyData(this.currentUser.id);

    // Subscribe to chat if user is logged in
    const userId = this.tokenService.getUser();
    if (userId) {
      this.chatsService.getMessages().subscribe(() => { });
    }

    // Check if current user is Administrator
    const role = this.tokenService.getRole();
    this.isAdmin = (role === 'ADMINISTRATEUR');

    // Default Department (Initial Check)
    if (!this.currentUser.departement) {
      this.currentUser.departement = "VERMEG Group";
    }
  }

  loadHierarchyData(userId: number): void {
    this.loading = true;

    // Reset presence
    this.fetchedPresence = null;

    // Fetch Presence
    this.presenceService.getPresenceByUser(userId).subscribe({
      next: (data) => {
        if (Array.isArray(data)) {
          const today = new Date();
          const yesterday = new Date();
          yesterday.setDate(today.getDate() - 1);

          // Find records
          const todayRecord = data.find(p => this.isSameDay(p, today));
          const yesterdayRecord = data.find(p => this.isSameDay(p, yesterday));

          if (todayRecord) {
            this.fetchedPresence = { status: 'online', record: todayRecord };
          } else if (yesterdayRecord) {
            this.fetchedPresence = { status: 'away', record: yesterdayRecord };
          } else {
            this.fetchedPresence = { status: 'offline', record: null };
          }
        } else {
          this.fetchedPresence = null;
        }
      },
      error: (err) => console.error("Presence fetch error", err)
    });

    // 1. Get Path (Ancestors)
    this.orgChartService.getHierarchyPath(userId).subscribe({
      next: (path) => {
        this.ancestors = path;
      },
      error: (err) => console.error(err)
    });

    // 3. Get History
    this.orgChartService.getHierarchyHistory(userId).subscribe({
      next: (history) => {
        this.hierarchyHistory = history;
      },
      error: (err) => console.error("History fetch error", err)
    });

    // 2. Get Full Node (Subordinates)
    this.orgChartService.getNode(userId).subscribe({
      next: (node) => {
        this.currentUser = node;
        // Default Department Logic
        if (!this.currentUser.departement) {
          this.currentUser.departement = "VERMEG Group";
        }

        this.subordinates = node.subordinates || [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Failed to load profile data', '❌');
      }
    });
  }

  isSameDay(p: any, target: Date): boolean {
    if (!p.date) return false;
    let pDate: Date;
    if (Array.isArray(p.date)) {
      pDate = new Date(p.date[0], p.date[1] - 1, p.date[2]);
    } else {
      pDate = new Date(p.date);
    }
    return pDate.getDate() === target.getDate() &&
      pDate.getMonth() === target.getMonth() &&
      pDate.getFullYear() === target.getFullYear();
  }

  getPresenceStatus(user: OrgChartNode): string {
    // 1. Priority: Active Socket Connection (Real-time isOnline)
    if (user.isOnline) return 'online';

    // 2. Presence Service Data (fetched from DB Today)
    if (this.fetchedPresence && this.fetchedPresence.status !== 'offline') {
      return this.fetchedPresence.status;
    }

    // 3. Fallback: Last Login (Auth Service)
    if (user.lastLogin) {
      let lastLoginDate: Date;
      if (Array.isArray(user.lastLogin)) {
        const d = user.lastLogin as any;
        lastLoginDate = new Date(d[0], d[1] - 1, d[2], d[3] || 0, d[4] || 0);
      } else {
        lastLoginDate = new Date(user.lastLogin);
      }
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);

      // Check Today
      if (lastLoginDate.getDate() === today.getDate() &&
        lastLoginDate.getMonth() === today.getMonth() &&
        lastLoginDate.getFullYear() === today.getFullYear()) {
        return 'online';
      }

      // Check Yesterday
      if (lastLoginDate.getDate() === yesterday.getDate() &&
        lastLoginDate.getMonth() === yesterday.getMonth() &&
        lastLoginDate.getFullYear() === yesterday.getFullYear()) {
        return 'away';
      }
    }

    return 'offline';
  }

  /**
   * Navigate to a different user within the dialog
   */
  selectUser(user: OrgChartNode): void {
    if (user.id === this.currentUser.id) return;
    this.loadHierarchyData(user.id);
  }

  /**
   * Add a subordinate to the CURRENTLY VIEWED user
   */
  openAddSubordinate(): void {
    const dialogRef = this.dialog.open(AddSubordinateDialogComponent, {
      width: '450px',
      data: {
        supervisorId: this.currentUser.id,
        supervisorName: `${this.currentUser.prenom} ${this.currentUser.nom}`
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'success') {
        this.snackBar.open('Person added successfully', '✅', { duration: 3000 });
        this.loadHierarchyData(this.currentUser.id); // Refresh view
      }
    });
  }

  getInitials(user: OrgChartNode): string {
    const first = user.prenom?.charAt(0) || '';
    const last = user.nom?.charAt(0) || '';
    return (first + last).toUpperCase();
  }

  getDisplayName(user: OrgChartNode): string {
    return `${user.prenom} ${user.nom ? user.nom.toUpperCase() : ''}`;
  }

  sendMessage(): void {
    // Dismiss dialog first
    this.dialogRef.close();
    // Trigger the chat dock to open with this user
    this.chatsService.triggerOpenChat(this.currentUser.id);
  }

  // Edit Mode Flag
  isEditingDepartment: boolean = false;

  toggleEditDepartment(): void {
    if (this.isAdmin) {
      this.isEditingDepartment = !this.isEditingDepartment;
    }
  }

  saveDepartment(): void {
    if (!this.isAdmin) return;

    // CRITICAL: Preserve status to prevent accidental deactivation
    // If status is undefined/null, default to true (active)
    if (this.currentUser.status === undefined || this.currentUser.status === null) {
      this.currentUser.status = true;
    }

    console.log('=== SAVING DEPARTMENT (WITH STATUS PRESERVATION) ===');
    console.log('User ID:', this.currentUser.id);
    console.log('Department:', this.currentUser.departement);
    console.log('Status:', this.currentUser.status);

    // Call UserService to update the user
    this.userService.Update(this.currentUser.id, this.currentUser).subscribe({
      next: () => {
        this.snackBar.open('Department updated successfully', '✅', { duration: 3000 });
        this.isEditingDepartment = false; // Exit edit mode
        this.dialogRef.close('updated'); // Close the dialog automatically
      },
      error: (err) => {
        console.error('Error updating department:', err);
        this.snackBar.open('Failed to update department', '❌', { duration: 3000 });
      }
    });
  }

  navigateToProfile(): void {
    this.dialogRef.close();
    this.router.navigate(['/Profile', this.currentUser.id]);
  }

  getSupervisor(): OrgChartNode | undefined {
    if (!this.ancestors || this.ancestors.length < 2) return undefined;
    // The last element is the current user, the one before it is the supervisor
    return this.ancestors[this.ancestors.length - 2];
  }
}


