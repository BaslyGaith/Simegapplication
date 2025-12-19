import { Equipe } from "./equipe";
import { Projet } from "./projet";

export interface Groupe {
    id: number;
    nom: string;
    description: string;
    dateCreation: string;
    equipe?: Equipe;
    projets?: Projet[];
}
