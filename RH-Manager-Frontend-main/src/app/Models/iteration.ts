import { Lot } from "./lot";
import { Phase } from "./phase";

export class Iteration {
    id!: number;
    name!: string;
    description!: string;
    lot!: Lot;
    phases: Phase[] = [];
}
