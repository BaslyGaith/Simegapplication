import { Component, OnInit } from '@angular/core';
import { Depense } from '../../../Models/depense';
import { DepenseService } from '../../../Services/depense.service';
import { TokenStorageService } from '../../../Services/token.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-depense',
    standalone: true,
    imports: [CommonModule, FormsModule, MatIconModule],
    templateUrl: './depense.component.html',
    styleUrls: ['./depense.component.css']
})
export class DepenseComponent implements OnInit {
    depenses: Depense[] = [];
    newDepense: Depense = new Depense();
    currentUser: any;
    isFinancialOrAdmin: boolean = false;

    constructor(private depenseService: DepenseService, private tokenStorage: TokenStorageService) { }

    ngOnInit(): void {
        this.currentUser = this.tokenStorage.getUser();
        this.isFinancialOrAdmin = this.currentUser.role === 'FINANCIAL' || this.currentUser.role === 'ADMINISTRATEUR';
        this.loadDepenses();
    }

    loadDepenses(): void {
        if (this.isFinancialOrAdmin) {
            this.depenseService.getAllDepenses().subscribe((data: Depense[]) => {
                this.depenses = data;
            });
        } else {
            this.depenseService.getDepensesByEmployee(this.currentUser.id).subscribe((data: Depense[]) => {
                this.depenses = data;
            });
        }
    }

    addDepense(): void {
        this.depenseService.createDepense(this.newDepense, this.currentUser.id).subscribe(() => {
            this.loadDepenses();
            this.newDepense = new Depense(); // Reset form
        });
    }

    updateStatus(id: number, status: string): void {
        const comment = prompt("Enter comment (optional):") || "";
        this.depenseService.updateStatus(id, status, comment).subscribe(() => {
            this.loadDepenses();
        });
    }

    deleteDepense(id: number): void {
        if (confirm("Are you sure you want to delete this expense?")) {
            this.depenseService.deleteDepense(id).subscribe(() => {
                this.loadDepenses();
            });
        }
    }
}
