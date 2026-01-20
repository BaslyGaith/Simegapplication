import { Tache } from "./tache";
import { Equipe } from "./equipe";

export class Projet {
  id?: number;
  projectName: string = '';
  projectDesc: string = '';
  // Alias for compatibility
  get projectDescription(): string { return this.projectDesc; }
  status: string = 'CREATED';
  team: Equipe = new Equipe();
  startDate!: Date;
  endDate!: Date;
  taches: Tache[] = [];
  progress: number = 0;
}
