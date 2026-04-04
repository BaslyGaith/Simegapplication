export class PerformanceObjective {
    id?: number;
    title: string = '';
    goals: string = '';
    kpi: string = '';
    timing: string = '';
    weighting: number = 0;
    employeeEvaluation: number = 0;
    employeeComment: string = '';
}

export class PerformanceCampaign {
    id?: number;
    name: string = '';
    startDate: string = '';
    endDate: string = '';
    active: boolean = true;
    description: string = '';
}

export class Evaluation {
    id?: number;
    titre: string = '';
    status: 'DRAFT' | 'SUBMITTED' | 'VALIDATED_BY_N1' | 'MODIFICATION_REQUESTED' | 'COMPLETED' = 'DRAFT';
    campaign?: PerformanceCampaign;
    evalue?: any;
    evaluateur?: any;
    individualObjectives: PerformanceObjective[] = [];
}
