import { Iteration } from "./iteration";
import { Tache } from "./tache";

export class Phase {
    id!: number;
    name!: string;
    description!: string;
    iteration!: Iteration;
    taches: Tache[] = [];
}
