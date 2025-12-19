import { Component, OnInit } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { NgForOf, NgIf, CommonModule } from "@angular/common";
import { MatIconModule } from "@angular/material/icon";
import { SearchPipe } from "../../../search.pipe";
import { TokenStorageService } from "../../../Services/token.service";
import { NgxPaginationModule } from "ngx-pagination";
import { SupportRequestService } from "../../../Services/support-request.service";

@Component({
  selector: 'app-reclamation',
  standalone: true,
  imports: [
    FormsModule,
    NgForOf,
    MatIconModule,
    NgIf,
    SearchPipe,
    NgxPaginationModule,
    CommonModule
  ],
  templateUrl: './reclamation.component.html',
  styleUrl: './reclamation.component.css'
})
export class ReclamationComponent implements OnInit {
  userRequests: any[] = [];
  p: number = 1;
  searchText = '';

  // Create Request Form
  newRequest = {
    title: '',
    description: '',
    teamCategory: '',
    requestType: ''
  };

  availableTeams: any[] = [];
  availableTypes: any[] = [];

  isLoading = false;
  userRole: string = "";

  constructor(
    private supportRequestService: SupportRequestService,
    private tokenStorage: TokenStorageService
  ) {
    this.userRole = this.tokenStorage.getRole();
  }

  ngOnInit() {
    this.loadMyRequests();
    this.loadTeams();
  }

  loadMyRequests() {
    this.isLoading = true;
    this.supportRequestService.getMyRequests().subscribe({
      next: (data) => {
        this.userRequests = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Error loading requests:", err);
        this.isLoading = false;
      }
    });
  }

  loadTeams() {
    this.supportRequestService.getTeams().subscribe({
      next: (teams) => {
        this.availableTeams = teams;
      },
      error: (err) => console.error("Error loading teams:", err)
    });
  }

  onTeamChange() {
    this.newRequest.requestType = '';
    if (this.newRequest.teamCategory) {
      this.supportRequestService.getRequestTypes(this.newRequest.teamCategory).subscribe({
        next: (types) => {
          this.availableTypes = types;
        },
        error: (err) => console.error("Error loading types:", err)
      });
    } else {
      this.availableTypes = [];
    }
  }

  submitRequest() {
    if (!this.newRequest.title || !this.newRequest.requestType) return;

    this.supportRequestService.createSupportRequest({
      title: this.newRequest.title,
      description: this.newRequest.description,
      requestType: this.newRequest.requestType
    }).subscribe({
      next: () => {
        this.loadMyRequests();
        this.resetForm();
        // Close modal logic would ideally be handled via a viewchild or similar
        // but since the original used data-toggle, it will close if button is type submit/dismiss
      },
      error: (err) => console.error("Error creating request:", err)
    });
  }

  resetForm() {
    this.newRequest = {
      title: '',
      description: '',
      teamCategory: '',
      requestType: ''
    };
    this.availableTypes = [];
  }

  getStatusClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'OPEN': return 'status-badge open';
      case 'IN_PROGRESS': return 'status-badge in-progress';
      case 'RESOLVED': return 'status-badge resolved';
      case 'REJECTED': return 'status-badge rejected';
      default: return 'status-badge';
    }
  }

  setPage(event: number) {
    this.p = event;
  }
}
