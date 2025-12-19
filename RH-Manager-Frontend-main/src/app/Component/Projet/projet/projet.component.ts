import { Component } from '@angular/core';
import { ProjetService } from "../../../Services/Projet/projet.service";
import { Projet } from "../../../Models/projet";
import { FormsModule } from "@angular/forms";
import { DatePipe, NgForOf } from "@angular/common";
import { Utilisateur } from "../../../Models/utilisateur";

@Component({
  selector: 'app-projet',
  standalone: true,
  imports: [NgForOf, DatePipe, FormsModule],
  templateUrl: './projet.component.html',
  styleUrl: './projet.component.css'
})
export class ProjetComponent {
  listProjet: Projet[] = [];
  constructor(private projetService: ProjetService) {
    this.projetService.getAll().subscribe(
      (data: Projet[]) => {
        this.listProjet = data;
        console.log(data)
      },
      (error) => {
        console.log(error + " - no projects found");
      }
    );
  }
  selected_item: Projet = new Projet();


  delete(arg0: number) {
    const index = this.listProjet.findIndex(
      (projet) => projet.id === arg0
    );
    if (index !== -1) {
      this.listProjet.splice(index, 1);
      console.log(`Project with id ${arg0} deleted successfully.`);
    } else {
      console.log(`Project with id ${arg0} not found.`);
    }
  }

  edit(_t12: Projet) {
    this.selected_item = _t12;
  }

  saveChanges() {
    const index = this.listProjet.findIndex(
      (projet) => projet.id === this.selected_item.id
    );
    if (index !== -1) {
      this.listProjet[index] = this.selected_item;
      console.log(
        `Project with id ${this.selected_item.id} modified successfully.`
      );
    } else {
      console.log(`Project with id ${this.selected_item.id} not found.`);
    }
  }

}
