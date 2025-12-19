import { Tache } from "./tache";
import { Lot } from "./lot";
import { Equipe } from "./equipe";

export class Projet {
  id?: number;
  projectName: string = '';
  projectDesc: string = '';
  // Alias for compatibility
  get projectDescription(): string { return this.projectDesc; }
  status: string = 'CREATED';
  team: Equipe = new Equipe();
  groupe?: any; // Using any to avoid circular dependency for now, or import Groupe
  startDate!: Date;
  endDate!: Date;
  taches: Tache[] = [];
  lots!: Lot[];
  progress: number = 0;
}
