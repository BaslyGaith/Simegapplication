export class Utilisateur {
  id?: number;
  idUtilisateur?: number;
  nom?: string;
  prenom?: string;
  type?: string;
  email?: string;
  poste?: string;
  login?: string;
  password?: string;
  status?: boolean;
  profileImage?: string;
  departement?: string;
  address?: string;
  dateNaissance?: string;
  dateEmbauche?: string;
  salaire?: number;
  annualLeaveBalance?: number;
  sickLeaveBalance?: number;

  // Org Chart hierarchy
  supervisorId?: number;
  subordinateCount?: number;
}

export interface OrgChartNode {
  id: number;
  nom: string;
  prenom: string;
  poste: string;
  type: string;
  profileImage?: string;
  email?: string;
  supervisorId?: number;
  supervisorName?: string;
  subordinateCount: number;
  subordinates?: OrgChartNode[];
  lastLogin?: string;
  isOnline?: boolean;
  departement?: string;
  status?: boolean;
}
