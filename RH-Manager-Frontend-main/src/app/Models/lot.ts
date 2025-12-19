import { Projet } from "./projet";
import { Iteration } from "./iteration";

export class Lot {
    id!: number;
    name!: string;
    description!: string;
    projet!: Projet;
    iterations: Iteration[] = [];
}
