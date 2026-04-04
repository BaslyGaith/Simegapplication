import { Utilisateur } from './utilisateur';

export interface LeaveRequest {
    id?: number;
    requester?: Utilisateur;
    approver?: Utilisateur;
    leaveType: LeaveType;
    startDate: string;
    endDate: string;
    reason?: string;
    status?: LeaveRequestStatus;
    rejectionReason?: string;
    createdAt?: string;
    approvalDate?: string;
    hoursPerDay?: number;
    totalDays?: number;
    totalHours?: number;
    attachmentPath?: string;
    startHalfDay?: 'MORNING' | 'AFTERNOON' | 'FULL_DAY';
    endHalfDay?: 'MORNING' | 'AFTERNOON' | 'FULL_DAY';
}

export enum LeaveType {
    ANNUAL = 'ANNUAL',
    SICK = 'SICK',
    MATERNITY = 'MATERNITY',
    PATERNITY = 'PATERNITY',
    UNPAID = 'UNPAID',
    TRAINING = 'TRAINING',
    OTHER = 'OTHER'
}

export enum LeaveRequestStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
    CANCELLED = 'CANCELLED'
}

export const LeaveTypeLabels: { [key: string]: string } = {
    'ANNUAL': 'Annual Leave',
    'SICK': 'Sick Leave',
    'MATERNITY': 'Maternity Leave',
    'PATERNITY': 'Paternity Leave',
    'UNPAID': 'Unpaid Leave',
    'TRAINING': 'Training Leave',
    'OTHER': 'Other'
};
