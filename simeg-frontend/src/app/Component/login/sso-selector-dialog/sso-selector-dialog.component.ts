import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-sso-selector-dialog',
    standalone: true,
    imports: [CommonModule, FormsModule, MatDialogModule, MatIconModule, MatButtonModule],
    templateUrl: './sso-selector-dialog.component.html',
    styleUrl: './sso-selector-dialog.component.css'
})
export class SsoSelectorDialogComponent implements OnInit {
    provider: string = '';
    emailInput: string = '';
    showInput: boolean = false;

    // Mock "saved" accounts to look real
    accounts = [
        { email: 'mohamedgaithb@gmail.com', name: 'Mohamed Gaith Basly', image: 'https://ui-avatars.com/api/?name=Mohamed+Gaith&background=0D8ABC&color=fff' },
        { email: 'yosra.shil01@gmail.com', name: 'Yosra Shil', image: 'https://ui-avatars.com/api/?name=Yosra+Shil&background=d32f2f&color=fff' }
    ];

    constructor(
        public dialogRef: MatDialogRef<SsoSelectorDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.provider = data.provider;
    }

    ngOnInit(): void { }

    selectAccount(email: string) {
        this.dialogRef.close(email);
    }

    submitCustomEmail() {
        if (this.emailInput && this.emailInput.includes('@')) {
            this.dialogRef.close(this.emailInput);
        }
    }

    cancel() {
        this.dialogRef.close(null);
    }
}
