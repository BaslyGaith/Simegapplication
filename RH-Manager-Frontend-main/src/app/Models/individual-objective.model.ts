export class IndividualObjective {
    id?: number;
    title: string = '';
    goals: string = '';
    kpi: string = '';
    timing: string = '';
    weighting: number = 0;
    employeeEvaluation: number = 0;
    employeeComment: string = '';
    status: 'Added' | 'Validated' | 'Remodified' = 'Added';

    // Tracking fields (mocking relationship for now if backend doesn't support)
    userId?: number;
    campaignId?: number;
}

export class PerformanceCampaign {
    id?: number;
    name: string = '';
    startDate: string = '';
    endDate: string = '';
    status: 'ACTIVE' | 'CLOSED' = 'ACTIVE';
    description: string = '';
}
