import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Groupe } from '../../../../Models/groupe';
import { GroupeService } from '../../../../Services/groupe.service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-group-details',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule, MatCardModule],
  templateUrl: './group-details.component.html',
  styleUrl: './group-details.component.css'
})
export class GroupDetailsComponent implements OnInit {
  group!: Groupe;
  groupId!: number;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private groupeService: GroupeService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.groupId = +params['id'];
      this.loadGroup();
    });
  }

  loadGroup() {
    this.groupeService.getGroupe(this.groupId).subscribe(group => {
      this.group = group;
    });
  }

  openAddProjectDialog() {
    // Redirect to Projects page to create a new project
    // Ideally, we would pass the group ID to pre-select it, but for now just redirect
    this.router.navigate(['/Dashboard/Project']);
  }

  openProjectDetails(projectId: number) {
    this.router.navigate(['/Dashboard/Project', projectId]);
  }
}
