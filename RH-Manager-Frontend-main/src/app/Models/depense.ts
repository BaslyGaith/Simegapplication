import { Utilisateur } from "./utilisateur";

export class Depense {
    id!: number;
    description!: string;
    amount!: number;
    date!: Date;
    status!: string;
    comment!: string;
    employee?: Utilisateur;
}
