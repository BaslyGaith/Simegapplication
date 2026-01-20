import { Projet } from "./projet";
import { Utilisateur } from "./utilisateur";
import { SousTache } from "./sousTache";

export class Tache {
  id!: number;
  nom: string = '';
  description: string = '';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Rejected' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED' = 'Open';
  progress: number = 0;
  priority: string = 'MEDIUM';
  dailyRate: number = 0;
  cost: number = 0; // Total Amount / Fixed Price
  pricingModel: 'TIME_AND_MATERIAL' | 'FIXED_PRICE' = 'TIME_AND_MATERIAL';
  billable: boolean = false;
  comments: string = '';
  dateDebut!: Date;
  dateFin!: Date;
  predecessors?: string; // e.g. "1SS"
  projet?: Projet;
  superviser?: Utilisateur;
  membres: Utilisateur[] = [];
  sousTaches: SousTache[] = [];
  participants?: Utilisateur[];
  updatedAt?: string;
  createdAt?: string;
  historique?: any[];
  createdBy?: Utilisateur;
  commentaires: any[] = []; // Using any[] for now to avoid creating Commentaire model if not strictly needed, or I can create it.
}
