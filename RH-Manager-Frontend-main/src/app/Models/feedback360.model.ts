/**
 * TypeScript model for 360-degree feedback cycle
 */
export interface Feedback360 {
    id?: number;
    targetUser: {
        id: number;
        nom: string;
        prenom: string;
        email: string;
    };
    reviewCycle: string;
    status: FeedbackStatus;
    dueDate: string; // ISO date string
    competencies: string;
    createdBy: {
        id: number;
        nom: string;
        prenom: string;
    };
    createdAt?: string;
    closedAt?: string;
    responses?: FeedbackResponse[];
}

/**
 * TypeScript model for individual feedback response
 */
export interface FeedbackResponse {
    id?: number;
    feedback360: {
        id: number;
    };
    respondent: {
        id: number;
        nom: string;
        prenom: string;
    };
    respondentType: RespondentType;
    ratingsJson?: string;
    ratings?: { [competency: string]: number };
    strengths?: string;
    improvements?: string;
    submittedAt?: string;
    isAnonymous: boolean;
}

/**
 * Enum for feedback cycle status
 */
export enum FeedbackStatus {
    DRAFT = 'DRAFT',
    ACTIVE = 'ACTIVE',
    COMPLETED = 'COMPLETED',
    CLOSED = 'CLOSED'
}

/**
 * Enum for respondent type
 */
export enum RespondentType {
    SELF = 'SELF',
    PEER = 'PEER',
    MANAGER = 'MANAGER',
    SUBORDINATE = 'SUBORDINATE'
}

/**
 * Aggregated results by respondent type
 */
export interface AggregatedResults {
    [respondentType: string]: {
        [competency: string]: number;
    };
}
