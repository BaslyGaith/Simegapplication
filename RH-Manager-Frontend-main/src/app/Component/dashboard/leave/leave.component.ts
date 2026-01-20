import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { LeaveRequestService } from '../../../Services/leave-request.service';
import { TokenStorageService } from '../../../Services/token.service';
import { UserService } from '../../../Services/user.service';
import { LeaveRequest, LeaveType, LeaveRequestStatus, LeaveTypeLabels } from '../../../Models/leave-request';

interface CalendarDay {
    date: Date;
    dayNumber: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    leaves: LeaveRequest[];
}

@Component({
    selector: 'app-leave',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        MatIconModule,
        MatButtonModule,
        MatProgressBarModule,
        MatSnackBarModule
    ],
    templateUrl: './leave.component.html',
    styleUrls: ['./leave.component.css']
})
export class LeaveComponent implements OnInit {
    // User data
    currentUserId: number = 0;
    userRole: string = '';

    // Tab navigation
    activeTab: 'my-requests' | 'pending' | 'calendar' = 'my-requests';

    // Data
    myRequests: LeaveRequest[] = [];
    pendingApprovals: LeaveRequest[] = [];
    allApprovedLeaves: LeaveRequest[] = [];

    // Stats
    totalRequests: number = 0;
    approvedRequests: number = 0;
    pendingRequests: number = 0;
    pendingApprovalCount: number = 0;

    // Balances
    annualBalance: number = 0;
    sickBalance: number = 0;

    // Calendar
    currentMonth: Date = new Date();
    calendarDays: CalendarDay[] = [];
    weekDays: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Form modal
    showRequestForm: boolean = false;
    showRejectModal: boolean = false;
    newRequest: LeaveRequest = this.initNewRequest();
    selectedRequest: LeaveRequest | null = null;
    rejectReason: string = '';

    // Leave types for dropdown
    leaveTypes = Object.values(LeaveType);
    leaveTypeLabels = LeaveTypeLabels;

    constructor(
        private leaveService: LeaveRequestService,
        private userService: UserService,
        private tokenStorage: TokenStorageService,
        private snackBar: MatSnackBar
    ) { }

    ngOnInit(): void {
        this.currentUserId = this.tokenStorage.getUser() as number;
        this.userRole = this.tokenStorage.getRole() || '';
        this.loadUserBalance();
        this.loadData();
    }

    loadUserBalance(): void {
        this.userService.get(this.currentUserId).subscribe({
            next: (user: any) => {
                this.annualBalance = user.annualLeaveBalance || 0;
                this.sickBalance = user.sickLeaveBalance || 0;
            },
            error: () => console.error('Failed to load user balance')
        });
    }

    loadData(): void {
        // Load my requests
        this.leaveService.getMyRequests(this.currentUserId).subscribe({
            next: (requests) => {
                this.myRequests = requests;
                this.calculateMyStats();
            },
            error: () => this.showError('Failed to load your requests')
        });

        // Load pending approvals (if manager/director/admin)
        if (this.canApprove()) {
            this.leaveService.getPendingForApproval(this.currentUserId).subscribe({
                next: (requests) => {
                    this.pendingApprovals = requests;
                    this.pendingApprovalCount = requests.length;
                },
                error: () => { }
            });
        }

        // Load approved leaves for calendar  
        const calendarObs = this.isDirectorGeneral()
            ? this.leaveService.getAllApprovedLeaves()
            : this.leaveService.getUserCalendar(this.currentUserId);

        calendarObs.subscribe({
            next: (leaves) => {
                console.log('DEBUG: Loaded calendar leaves:', leaves);
                this.allApprovedLeaves = leaves.filter(l => l.status === 'APPROVED');
                this.generateCalendar();
            },
            error: () => this.showError('Failed to load calendar data')
        });
    }

    calculateMyStats(): void {
        this.totalRequests = this.myRequests.length;
        this.approvedRequests = this.myRequests.filter(r => r.status === 'APPROVED').length;
        this.pendingRequests = this.myRequests.filter(r => r.status === 'PENDING').length;
    }

    // Calendar methods
    generateCalendar(): void {
        const year = this.currentMonth.getFullYear();
        const month = this.currentMonth.getMonth();

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - startDate.getDay());

        const endDate = new Date(lastDay);
        endDate.setDate(endDate.getDate() + (6 - endDate.getDay()));

        this.calendarDays = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const current = new Date(startDate);
        while (current <= endDate) {
            const dayDate = new Date(current);
            this.calendarDays.push({
                date: dayDate,
                dayNumber: dayDate.getDate(),
                isCurrentMonth: dayDate.getMonth() === month,
                isToday: dayDate.getTime() === today.getTime(),
                leaves: this.getLeavesForDate(dayDate)
            });
            current.setDate(current.getDate() + 1);
        }
    }

    getLeavesForDate(date: Date): LeaveRequest[] {
        return this.allApprovedLeaves.filter(leave => {
            const start = new Date(leave.startDate);
            const end = new Date(leave.endDate);
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);
            date.setHours(0, 0, 0, 0);
            return date >= start && date <= end;
        });
    }

    previousMonth(): void {
        this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1, 1);
        this.generateCalendar();
    }

    nextMonth(): void {
        this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 1);
        this.generateCalendar();
    }

    // Request form methods
    initNewRequest(): LeaveRequest {
        return {
            leaveType: LeaveType.ANNUAL,
            startDate: '',
            endDate: '',
            reason: ''
        };
    }

    openRequestForm(): void {
        this.newRequest = this.initNewRequest();
        this.showRequestForm = true;
    }

    closeRequestForm(): void {
        this.showRequestForm = false;
    }

    submitRequest(): void {
        if (!this.newRequest.startDate || !this.newRequest.endDate) {
            this.showError('Please select start and end dates');
            return;
        }

        this.leaveService.createRequest(this.newRequest, this.currentUserId).subscribe({
            next: () => {
                this.showSuccess('Leave request submitted successfully');
                this.closeRequestForm();
                this.loadData();
                this.loadUserBalance();
            },
            error: () => this.showError('Failed to submit request')
        });
    }

    // Approval methods
    approveRequest(request: LeaveRequest): void {
        if (!request.id) return;

        this.leaveService.approveRequest(request.id, this.currentUserId).subscribe({
            next: () => {
                this.showSuccess('Request approved successfully');
                this.loadData();
                this.generateCalendar();
            },
            error: () => this.showError('Failed to approve request')
        });
    }

    openRejectModal(request: LeaveRequest): void {
        this.selectedRequest = request;
        this.rejectReason = '';
        this.showRejectModal = true;
    }

    closeRejectModal(): void {
        this.showRejectModal = false;
        this.selectedRequest = null;
    }

    confirmReject(): void {
        if (!this.selectedRequest?.id) return;

        this.leaveService.rejectRequest(this.selectedRequest.id, this.currentUserId, this.rejectReason).subscribe({
            next: () => {
                this.showSuccess('Request rejected');
                this.closeRejectModal();
                this.loadData();
            },
            error: () => this.showError('Failed to reject request')
        });
    }

    cancelRequest(request: LeaveRequest): void {
        if (!request.id) return;
        if (!confirm('Are you sure you want to cancel this request?')) return;

        this.leaveService.cancelRequest(request.id, this.currentUserId).subscribe({
            next: () => {
                this.showSuccess('Request cancelled');
                this.loadData();
            },
            error: () => this.showError('Failed to cancel request')
        });
    }

    // Utility methods
    canApprove(): boolean {
        return ['MANAGER', 'DIRECTOR', 'ADMINISTRATEUR', 'RH'].includes(this.userRole);
    }

    isDirectorGeneral(): boolean {
        return this.userRole === 'ADMINISTRATEUR';
    }

    getStatusClass(status: string | undefined): string {
        switch (status) {
            case 'PENDING': return 'status-pending';
            case 'APPROVED': return 'status-approved';
            case 'REJECTED': return 'status-rejected';
            case 'CANCELLED': return 'status-cancelled';
            default: return '';
        }
    }

    getLeaveTypeLabel(type: string): string {
        return this.leaveTypeLabels[type] || type;
    }

    formatDate(dateStr: string | undefined): string {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    private showSuccess(message: string): void {
        this.snackBar.open(message, '✓', { duration: 3000, panelClass: ['success-snackbar'] });
    }

    private showError(message: string): void {
        this.snackBar.open(message, '✗', { duration: 3000, panelClass: ['error-snackbar'] });
    }
}
