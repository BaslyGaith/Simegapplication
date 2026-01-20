import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { OrgChartService } from '../../../../../Services/orgchart.service';
import { OrgChartNode } from '../../../../../Models/utilisateur';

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
    MatSnackBarModule
  ],
  template: `
    <div class="dialog-container">
      <h2 mat-dialog-title>Add Subordinate</h2>
      <p class="subtitle">Add person under {{ data.supervisorName }}</p>
      
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Select Person</mat-label>
          <mat-select [(ngModel)]="selectedUserId">
            <mat-option *ngFor="let user of unassignedUsers" [value]="user.id">
              {{ user.prenom }} {{ user.nom }} - {{ user.poste || user.type }}
            </mat-option>
          </mat-select>
        </mat-form-field>
        
        <p class="empty-message" *ngIf="unassignedUsers.length === 0 && !loading">
          No unassigned users available
        </p>
        
        <p class="loading-message" *ngIf="loading">Loading users...</p>
      </mat-dialog-content>
      
      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Cancel</button>
        <button mat-raised-button color="primary" 
                [disabled]="!selectedUserId || saving"
                (click)="onSave()">
          {{ saving ? 'Saving...' : 'Add' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 8px;
    }
    
    h2 {
      margin: 0 0 4px;
    }
    
    .subtitle {
      color: #666;
      font-size: 14px;
      margin: 0 0 16px;
    }
    
    .full-width {
      width: 100%;
    }
    
    .empty-message, .loading-message {
      color: #888;
      text-align: center;
      padding: 20px;
      font-size: 14px;
    }
    
    mat-dialog-actions {
      padding-top: 16px;
    }

    /* Dark Mode Support */
    :host-context(body.dark) .subtitle {
      color: #94a3b8;
    }
    
    :host-context(body.dark) .empty-message, 
    :host-context(body.dark) .loading-message {
      color: #94a3b8;
    }

    :host-context(body.dark) h2 {
        color: #f1f5f9;
    }
  `]
})
export class AddSubordinateDialogComponent implements OnInit {
  unassignedUsers: OrgChartNode[] = [];
  selectedUserId: number | null = null;
  loading = true;
  saving = false;

  constructor(
    public dialogRef: MatDialogRef<AddSubordinateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { supervisorId: number; supervisorName: string },
    private orgChartService: OrgChartService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit(): void {
    this.loadUnassignedUsers();
  }

  loadUnassignedUsers(): void {
    this.loading = true;
    this.orgChartService.getUnassignedUsers().subscribe({
      next: (users) => {
        this.unassignedUsers = users;
        this.loading = false;
      },
      error: () => {
        this.snackBar.open('Failed to load users', '❌', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (!this.selectedUserId) return;

    this.saving = true;
    this.orgChartService.assignToSupervisor(this.selectedUserId, this.data.supervisorId).subscribe({
      next: () => {
        this.dialogRef.close('success');
      },
      error: () => {
        this.snackBar.open('Failed to add subordinate', '❌', { duration: 3000 });
        this.saving = false;
      }
    });
  }
}
