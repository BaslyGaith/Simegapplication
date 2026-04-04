import { Component, Inject, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { OrgChartService } from '../../../../../Services/orgchart.service';
import { UserService } from '../../../../../Services/user.service';
import { OrgChartNode } from '../../../../../Models/utilisateur';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-add-subordinate-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatDividerModule
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <h2 mat-dialog-title>{{ data.mode === 'ASSIGNED_ONLY' ? 'Reassign Member' : 'Add New Member' }}</h2>
        <button mat-icon-button (click)="onCancel()" class="close-btn">
          <mat-icon>close</mat-icon>
        </button>
      </div>
      
      <mat-dialog-content>
        <p class="subtitle" *ngIf="data.mode === 'ASSIGNED_ONLY'">
          Select a colleague from another team to move to <b>{{ data.supervisorName }}</b>'s team
        </p>
        <p class="subtitle" *ngIf="data.mode !== 'ASSIGNED_ONLY'">
          Select an available colleague to join the team of <b>{{ data.supervisorName }}</b>
        </p>
        
        <!-- SEARCH BOX AT THE VERY TOP -->
        <div class="search-section">
          <div class="custom-search-field">
            <mat-icon>search</mat-icon>
            <input #searchInput type="text" [(ngModel)]="filterText" 
                   placeholder="Search by name or role..." (input)="filterUsers()"
                   autocomplete="off">
          </div>
        </div>

        <!-- RESULTS LIST - ALWAYS VISIBLE (NO DROP-DOWN) -->
        <div class="results-list-wrapper">
          <div class="list-label" *ngIf="!loading">
            {{ filteredUsers.length }} {{ data.mode === 'ASSIGNED_ONLY' ? 'Colleagues matched' : 'Available People' }}
          </div>

          <div class="loading-spinner" *ngIf="loading">
            <div class="spinner"></div>
            <span>Scanning directory...</span>
          </div>

          <div class="list-scroll-area" *ngIf="!loading">
            <div class="person-item" 
                 *ngFor="let user of filteredUsers" 
                 [class.active]="selectedUserId === user.id"
                 (click)="selectedUserId = user.id">
              <div class="avatar-circle">
                {{ user.prenom.charAt(0) }}{{ user.nom.charAt(0) }}
              </div>
              <div class="person-details">
                <div class="name">
                  {{ user.prenom }} {{ user.nom }}
                  <span class="moving-label" *ngIf="user.supervisorName">
                    (currently in {{ user.supervisorName }})
                  </span>
                </div>
                <div class="role">{{ user.poste || 'Team Member' }}</div>
              </div>
              <mat-icon class="check-icon" *ngIf="selectedUserId === user.id">check_circle</mat-icon>
            </div>

            <div class="empty-state" *ngIf="filteredUsers.length === 0 && !loading">
              <mat-icon>person_search</mat-icon>
              <p>No matches for "{{ filterText }}"</p>
            </div>
          </div>
        </div>
      </mat-dialog-content>
      
      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()" class="cancel-link">Cancel</button>
        <button class="add-button" 
                [disabled]="!selectedUserId || saving"
                (click)="onSave()">
          <mat-icon *ngIf="!saving">{{ data.mode === 'ASSIGNED_ONLY' ? 'swap_horiz' : 'person_add' }}</mat-icon>
          <span>{{ saving ? 'Saving...' : (data.mode === 'ASSIGNED_ONLY' ? 'Reassign Member' : 'Add Member') }}</span>
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      display: flex;
      flex-direction: column;
      max-height: 85vh;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
    }

    h2 {
      margin: 0 !important;
      font-size: 22px;
      font-weight: 700;
      color: #1e293b;
    }

    .subtitle {
      color: #64748b;
      font-size: 14.5px;
      line-height: 1.5;
      margin: 0 0 24px;
      display: block;
    }

    .search-section {
      margin-bottom: 16px;
    }

    .custom-search-field {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 18px;
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      transition: all 0.2s ease;
    }

    .custom-search-field:focus-within {
      background: white;
      border-color: #6a5acd;
      box-shadow: 0 0 0 4px rgba(106, 90, 205, 0.1);
    }

    .custom-search-field mat-icon {
      color: #94a3b8;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .custom-search-field input {
      border: none;
      outline: none;
      background: transparent;
      width: 100%;
      font-size: 15px;
      color: #1e293b;
    }

    /* RESULTS LIST STYLES */
    .results-list-wrapper {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .list-label {
      padding: 10px 16px;
      font-size: 12px;
      font-weight: 700;
      color: #94a3b8;
      text-transform: uppercase;
      border-bottom: 1px solid #e2e8f0;
    }

    .list-scroll-area {
      max-height: 280px;
      overflow-y: auto;
      padding: 6px;
    }

    .person-item {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 10px 14px;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.2s;
      margin-bottom: 4px;
    }

    .person-item:hover {
      background: #f1f5f9;
    }

    .person-item.active {
      background: #eef2ff;
      border: 1px solid #6366f1;
    }

    .avatar-circle {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: #6366f1;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 14px;
    }

    .person-details {
      flex: 1;
    }

    .name {
      font-weight: 600;
      color: #1e293b;
      font-size: 14px;
    }

    .role {
      font-size: 12px;
      color: #64748b;
    }

    .moving-label {
      font-size: 11px;
      color: #f59e0b;
      font-weight: 500;
      margin-left: 6px;
      background: rgba(245, 158, 11, 0.1);
      padding: 1px 6px;
      border-radius: 6px;
    }

    .check-icon {
      color: #6366f1;
    }

    .empty-state {
      padding: 40px 20px;
      text-align: center;
      color: #94a3b8;
    }

    .empty-state mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      margin-bottom: 8px;
    }

    /* DIALOG ACTIONS */
    mat-dialog-actions {
      border-top: 1px solid #f1f5f9;
      padding: 20px 0 10px !important;
      margin-top: 20px;
    }

    .cancel-link {
      color: #64748b !important;
    }

    .add-button {
      background: #6366f1;
      color: white;
      border: none;
      padding: 10px 24px;
      border-radius: 10px;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .add-button:hover:not(:disabled) {
      background: #4f46e5;
      transform: translateY(-1px);
    }

    .add-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* DARK MODE SUPPORT */
    :host-context(body.dark) h2 { color: #f1f5f9; }
    :host-context(body.dark) .subtitle { color: #94a3b8; }
    :host-context(body.dark) .custom-search-field { background: #1e293b; border-color: #334155; }
    :host-context(body.dark) .custom-search-field input { color: #f1f5f9; }
    :host-context(body.dark) .results-list-wrapper { background: #0f172a; border-color: #334155; }
    :host-context(body.dark) .list-label { border-color: #334155; }
    :host-context(body.dark) .person-item:hover { background: #1e293b; }
    :host-context(body.dark) .name { color: #f1f5f9; }
    :host-context(body.dark) .person-item.active { background: #2d314d; }
    :host-context(body.dark) mat-dialog-actions { border-top-color: #334155; }

    /* SPINNER */
    .loading-spinner {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px;
      gap: 16px;
      color: #94a3b8;
    }
    .spinner {
      width: 30px;
      height: 30px;
      border: 3px solid rgba(99, 102, 241, 0.1);
      border-top-color: #6366f1;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class AddSubordinateDialogComponent implements OnInit {
  @ViewChild('searchInput') searchInput!: ElementRef;

  allUsers: OrgChartNode[] = [];
  filteredUsers: OrgChartNode[] = [];
  filterText: string = '';
  selectedUserId: number | null = null;
  loading = true;
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<AddSubordinateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { supervisorId: number; supervisorName: string; mode: 'ASSIGNED_ONLY' | 'UNASSIGNED_ONLY' | 'ALL' },
    private orgChartService: OrgChartService,
    private userService: UserService, // Correctly imported
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.loadAllUsers(); // Load ALL instead of just unassigned
    // Auto-focus search box
    setTimeout(() => {
      this.searchInput?.nativeElement?.focus();
    }, 400);
  }

  loadAllUsers(): void {
    this.loading = true;
    this.userService.getAll().subscribe({
      next: (users: any[]) => {
        // Map UtilisateurResponse to OrgChartNode
        let all = users
          .filter(u => u.status && u.id !== this.data.supervisorId) // Exclude inactive and self
          .map(u => ({
            id: u.id,
            nom: u.nom,
            prenom: u.prenom,
            poste: u.poste || 'Team Member',
            type: u.type,
            email: u.email,
            profileImage: u.profileImage,
            supervisorId: u.supervisor?.id || undefined,
            supervisorName: u.supervisor ? `${u.supervisor.prenom} ${u.supervisor.nom}` : undefined,
            subordinateCount: 0
          }));

        // Apply filtering based on mode
        if (this.data.mode === 'ASSIGNED_ONLY') {
          this.allUsers = all.filter(u => u.supervisorId !== undefined);
        } else if (this.data.mode === 'UNASSIGNED_ONLY') {
          this.allUsers = all.filter(u => u.supervisorId === undefined);
        } else {
          this.allUsers = all;
        }

        this.filteredUsers = this.allUsers;
        this.loading = false;
      },
      error: () => {
        this.snackBar.open('Network error. Could not sync directory.', '❌', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  filterUsers(): void {
    const query = this.filterText.toLowerCase().trim();
    if (!query) {
      this.filteredUsers = this.allUsers;
      return;
    }
    this.filteredUsers = this.allUsers.filter(user => {
      const full = `${user.prenom} ${user.nom}`.toLowerCase();
      const role = user.poste ? user.poste.toLowerCase() : '';
      return full.includes(query) || role.includes(query);
    });
  }

  onCancel(): void { this.dialogRef.close(); }

  onSave(): void {
    if (!this.selectedUserId) return;

    // Check if user is already assigned
    const selectedUser = this.allUsers.find(u => u.id === this.selectedUserId);
    const isMoving = selectedUser && selectedUser.supervisorId;

    this.saving = true;
    this.orgChartService.assignToSupervisor(this.selectedUserId, this.data.supervisorId).subscribe({
      next: () => {
        const msg = isMoving ? 'Member reassigned successfully' : 'Member added successfully';
        this.snackBar.open(msg, '✅', { duration: 3000 });
        this.dialogRef.close('success');
      },
      error: (err: any) => {
        console.error('Reassign error:', err);
        const errorMsg = err.error?.message || 'Could not assign member. Check for circular refs.';
        this.snackBar.open(errorMsg, '⚠️', { duration: 4000 });
        this.saving = false;
      }
    });
  }
}
