export class Objectif {
    id!: number;
    titre!: string;
    description!: string;
    dateDebut!: string;
    dateFin!: string;
    progressPercentage: number = 0;
    status!: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
    priorite!: 'LOW' | 'MEDIUM' | 'HIGH';
    utilisateur?: any;
    equipe?: any;
    dateCreation?: string;

    constructor() {
        this.status = 'NOT_STARTED';
        this.priorite = 'MEDIUM';
        this.progressPercentage = 0;
    }
}
