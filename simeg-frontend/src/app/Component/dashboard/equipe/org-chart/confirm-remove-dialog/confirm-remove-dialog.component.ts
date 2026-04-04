import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-confirm-remove-dialog',
    standalone: true,
    imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
    template: `
    <div class="confirm-container">
      <div class="header">
        <div class="warning-icon">
          <mat-icon>warning</mat-icon>
        </div>
        <h2 mat-dialog-title>Remove Member?</h2>
      </div>

      <mat-dialog-content>
        <p>Are you sure you want to remove <b>{{ data.name }}</b> from the organization hierarchy?</p>
        <div class="notice-box">
          <mat-icon>info</mat-icon>
          <span>All subordinates of this member will become <b>unassigned</b>.</span>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()" class="btn-cancel">Cancel</button>
        <button mat-raised-button (click)="onConfirm()" class="btn-confirm">
          Remove Member
        </button>
      </mat-dialog-actions>
    </div>
  `,
    styles: [`
    .confirm-container {
      padding: 10px;
    }
    .header {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      margin-bottom: 16px;
    }
    .warning-icon {
      width: 56px;
      height: 56px;
      background: #fff1f2;
      color: #e11d48;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 12px;
    }
    .warning-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }
    h2 {
      margin: 0 !important;
      font-weight: 700;
      color: #1e293b;
    }
    p {
      color: #64748b;
      text-align: center;
      font-size: 15px;
      line-height: 1.5;
      margin-bottom: 20px;
    }
    .notice-box {
      display: flex;
      align-items: center;
      gap: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 12px 16px;
      border-radius: 12px;
      color: #475569;
      font-size: 13.5px;
    }
    .notice-box mat-icon {
      color: #64748b;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }
    mat-dialog-actions {
      padding-top: 24px !important;
      gap: 12px;
    }
    .btn-cancel {
      color: #64748b !important;
      font-weight: 600;
    }
    .btn-confirm {
      background: #e11d48 !important;
      color: white !important;
      font-weight: 600;
      border-radius: 10px;
      padding: 0 20px;
    }
    
    :host-context(body.dark) h2 { color: #f1f5f9; }
    :host-context(body.dark) .notice-box { background: #1e293b; border-color: #334155; color: #cbd5e1; }
  `]
})
export class ConfirmRemoveDialogComponent {
    constructor(
        public dialogRef: MatDialogRef<ConfirmRemoveDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: { name: string }
    ) { }

    onCancel(): void {
        this.dialogRef.close(false);
    }

    onConfirm(): void {
        this.dialogRef.close(true);
    }
}
