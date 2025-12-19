import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Groupe } from '../../../../Models/groupe';
import { GroupeService } from '../../../../Services/groupe.service';
import { MatDialog } from '@angular/material/dialog';
import { AddGroupDialogComponent } from '../add-group-dialog/add-group-dialog.component';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { EquipeService } from '../../../../Services/Projet/equipe.service';

@Component({
  selector: 'app-groups-list',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, MatButtonModule, MatCardModule],
  templateUrl: './groups-list.component.html',
  styleUrl: './groups-list.component.css'
})
export class GroupsListComponent implements OnInit {
  groups: Groupe[] = [];
  teamId!: number;
  teamName: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private groupeService: GroupeService,
    private equipeService: EquipeService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.teamId = +params['id'];
      this.loadTeamInfo();
      this.loadGroups();
    });
  }

  loadTeamInfo() {
    this.equipeService.getEquipe(this.teamId).subscribe(team => {
      this.teamName = team.nom;
    });
  }

  loadGroups() {
    this.groupeService.getGroupesByTeam(this.teamId).subscribe(groups => {
      this.groups = groups;
    });
  }

  openAddGroupDialog() {
    const dialogRef = this.dialog.open(AddGroupDialogComponent, {
      width: '500px',
      data: { teamId: this.teamId }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadGroups();
      }
    });
  }

  openGroupDetails(groupId: number) {
    this.router.navigate(['/Dashboard/Groups', groupId]);
  }

  deleteGroup(event: Event, groupId: number) {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this group? All projects in it will be deleted.')) {
      this.groupeService.deleteGroupe(groupId).subscribe(() => {
        this.loadGroups();
      });
    }
  }

  editGroup(event: Event, group: Groupe) {
    event.stopPropagation();
    const dialogRef = this.dialog.open(AddGroupDialogComponent, {
      width: '500px',
      data: { teamId: this.teamId, group: group, isEdit: true }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadGroups();
      }
    });
  }
}
