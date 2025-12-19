import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { GroupeService } from '../../../../Services/groupe.service';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-add-group-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './add-group-dialog.component.html',
  styleUrl: './add-group-dialog.component.css'
})
export class AddGroupDialogComponent {
  groupForm: FormGroup;
  isEdit: boolean = false;

  constructor(
    private fb: FormBuilder,
    private groupeService: GroupeService,
    public dialogRef: MatDialogRef<AddGroupDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.isEdit = data.isEdit;
    this.groupForm = this.fb.group({
      nom: [data.group?.nom || '', Validators.required],
      description: [data.group?.description || '']
    });
  }

  onSubmit() {
    if (this.groupForm.valid) {
      const groupData = this.groupForm.value;

      if (this.isEdit) {
        this.groupeService.updateGroupe(this.data.group.id, groupData).subscribe({
          next: (res) => this.dialogRef.close(res),
          error: (err) => console.error(err)
        });
      } else {
        this.groupeService.createGroupe(this.data.teamId, groupData).subscribe({
          next: (res) => this.dialogRef.close(res),
          error: (err) => console.error(err)
        });
      }
    }
  }
}
