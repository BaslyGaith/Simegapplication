export class Evaluation {
    id!: number;
    titre!: string;
    type!: 'ANNUELLE' | 'SEMESTRIELLE' | 'TRIMESTRIELLE' | 'PROJET';
    dateEvaluation!: string;
    scoreGlobal!: number;
    commentaires!: string;
    objectifsAtteints!: string;
    pointsAmeliorer!: string;
    status!: 'DRAFT' | 'PENDING' | 'COMPLETED';
    evaluateur?: any;
    evalue?: any;
    equipe?: any;
    dateCreation?: string;

    constructor() {
        this.status = 'DRAFT';
        this.type = 'TRIMESTRIELLE';
        this.scoreGlobal = 0;
    }
}
