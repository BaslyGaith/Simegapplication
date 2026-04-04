import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';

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
    activeTab: 'my-requests' | 'pending' | 'calendar' | 'team-balances' | 'all-requests' = 'my-requests';
    calendarSubTab: 'team' | 'my-schedule' = 'team'; // Sub-tab for calendar view

    // Data
    myRequests: LeaveRequest[] = [];
    pendingApprovals: LeaveRequest[] = [];
    allApprovedLeaves: LeaveRequest[] = [];
    myApprovedLeaves: LeaveRequest[] = []; // For "My Holiday Schedule"
    teamMembers: any[] = [];
    allEmployees: any[] = []; // For RH/Admin to view all employee balances
    filteredEmployees: any[] = []; // Filtered list for search
    searchQuery: string = ''; // Search filter for team balances

    // History
    historyRequests: LeaveRequest[] = [];
    filteredHistory: LeaveRequest[] = [];
    historySearchName: string = '';
    historySearchType: string = '';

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
    newRequest: LeaveRequest = {
        leaveType: LeaveType.ANNUAL,
        startDate: '',
        endDate: '',
        reason: '',
        startHalfDay: 'MORNING',
        endHalfDay: 'AFTERNOON'
    };
    selectedRequest: LeaveRequest | null = null;
    selectedFile: File | null = null;
    rejectReason: string = '';
    riskAnalysis: any = null;
    isAnalyzing: boolean = false;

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

            // Load History for Managers/RH
            this.loadHistory();
        }

        // Load all employees for RH/Admin team balances view
        if (this.isRHOrAdmin()) {
            this.loadAllEmployeesBalances();
        }

        // Load calendar data
        if (this.canApprove() && !this.isDirectorGeneral()) {
            this.loadTeamCalendar();
            // Also load personal approved leaves for "My Holiday Schedule" sub-tab
            this.leaveService.getUserCalendar(this.currentUserId).subscribe({
                next: (leaves) => {
                    this.myApprovedLeaves = leaves;
                },
                error: () => console.error('Failed to load personal calendar')
            });
        } else {
            const calendarObs = this.isDirectorGeneral()
                ? this.leaveService.getAllApprovedLeaves()
                : this.leaveService.getUserCalendar(this.currentUserId);

            calendarObs.subscribe({
                next: (leaves) => {
                    this.allApprovedLeaves = leaves;
                    this.myApprovedLeaves = leaves; // For non-managers, same data
                    this.generateCalendar();
                },
                error: () => this.showError('Failed to load calendar data')
            });
        }
    }

    loadTeamCalendar(): void {
        const month = this.currentMonth.getMonth() + 1; // Backend expects 1-12
        const year = this.currentMonth.getFullYear();

        forkJoin({
            leaves: this.leaveService.getTeamCalendar(this.currentUserId, month, year),
            employees: this.userService.getEmployeesBySupervisor(this.currentUserId)
        }).subscribe({
            next: ({ leaves, employees }) => {
                this.allApprovedLeaves = leaves;
                this.teamMembers = employees;
                this.generateCalendar();
            },
            error: () => this.showError('Failed to load team calendar')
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

    getLeavesForDate(date: Date, leavesArray?: LeaveRequest[]): LeaveRequest[] {
        const leaves = leavesArray || this.allApprovedLeaves;
        return leaves.filter(leave => {
            const start = new Date(leave.startDate);
            const end = new Date(leave.endDate);
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);
            date.setHours(0, 0, 0, 0);
            return date >= start && date <= end;
        });
    }

    // Helper methods for Team Grid View
    getUniqueUsersFromLeaves(): any[] {
        return this.teamMembers;
    }

    getLeavesForUserAndDate(userId: number, date: Date): LeaveRequest[] {
        return this.allApprovedLeaves.filter(leave => {
            const start = new Date(leave.startDate);
            const end = new Date(leave.endDate);
            start.setHours(0, 0, 0, 0);
            end.setHours(0, 0, 0, 0);
            const checkDate = new Date(date);
            checkDate.setHours(0, 0, 0, 0);

            return leave.requester?.id === userId && (checkDate >= start && checkDate <= end);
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
            reason: '',
            startHalfDay: 'MORNING',
            endHalfDay: 'AFTERNOON'
        };
    }

    calculateTotalPreview(): number {
        if (!this.newRequest.startDate || !this.newRequest.endDate) return 0;

        const start = new Date(this.newRequest.startDate);
        const end = new Date(this.newRequest.endDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
        if (end < start) return 0;

        const diffTime = Math.abs(end.getTime() - start.getTime());
        const daysBetween = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // Exact same day logic as backend
        if (daysBetween === 0) {
            if (this.newRequest.startHalfDay === this.newRequest.endHalfDay) {
                return 0.5;
            }
            if (this.newRequest.startHalfDay === 'AFTERNOON' && this.newRequest.endHalfDay === 'MORNING') {
                return 0;
            }
            return 1.0;
        }

        let total = daysBetween + 1;

        if (this.newRequest.startHalfDay === 'AFTERNOON') total -= 0.5;
        if (this.newRequest.endHalfDay === 'MORNING') total -= 0.5;

        return Math.max(0, total);
    }

    openRequestForm(): void {
        this.newRequest = this.initNewRequest();
        this.showRequestForm = true;
    }

    closeRequestForm(): void {
        this.showRequestForm = false;
        this.selectedFile = null;
    }

    onFileSelected(event: any): void {
        const file: File = event.target.files[0];
        if (file) {
            this.selectedFile = file;
        }
    }

    submitRequest(): void {
        if (!this.newRequest.startDate || !this.newRequest.endDate) {
            this.showError('Please select start and end dates');
            return;
        }

        const requestObs = this.selectedFile
            ? this.leaveService.createRequestWithFile(this.newRequest, this.currentUserId, this.selectedFile)
            : this.leaveService.createRequest(this.newRequest, this.currentUserId);

        requestObs.subscribe({
            next: () => {
                this.showSuccess('Leave request submitted successfully');
                this.closeRequestForm();
                this.loadData();
                this.loadUserBalance();
            },
            error: (err) => {
                const message = err.error?.message || err.error || 'Failed to submit request';
                this.showError(message);
            }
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

    analyzeLeaveRisk(request: LeaveRequest): void {
        if (!request.id) return;
        this.isAnalyzing = true;
        this.riskAnalysis = null;
        this.selectedRequest = request;

        this.leaveService.analyzeRisk(request.id).subscribe({
            next: (analysis) => {
                this.riskAnalysis = analysis;
                this.isAnalyzing = false;
            },
            error: () => {
                this.showError('AI Risk Analysis failed');
                this.isAnalyzing = false;
            }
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

    isRHOrAdmin(): boolean {
        return ['ADMINISTRATEUR', 'RH'].includes(this.userRole);
    }

    // Load all employees with their balances for RH/Admin
    loadAllEmployeesBalances(): void {
        this.userService.getAll().subscribe({
            next: (employees: any[]) => {
                this.allEmployees = employees.map(emp => ({
                    ...emp,
                    usedAnnualLeave: 0,
                    usedSickLeave: 0
                }));
                this.filteredEmployees = [...this.allEmployees];
                // Load used leave data for each employee
                this.loadUsedLeaveData();
            },
            error: () => this.showError('Failed to load employees')
        });
    }

    // Load used leave data for employees
    loadUsedLeaveData(): void {
        this.leaveService.getAllApprovedLeaves().subscribe({
            next: (leaves: LeaveRequest[]) => {
                const currentYear = new Date().getFullYear();

                // Calculate used leave per employee
                this.allEmployees.forEach(emp => {
                    const empLeaves = leaves.filter(l =>
                        l.requester?.id === emp.id &&
                        new Date(l.startDate).getFullYear() === currentYear
                    );

                    emp.usedAnnualLeave = empLeaves
                        .filter(l => l.leaveType === 'ANNUAL')
                        .reduce((sum, l) => sum + (l.totalDays || 0), 0);

                    emp.usedSickLeave = empLeaves
                        .filter(l => l.leaveType === 'SICK')
                        .reduce((sum, l) => sum + (l.totalDays || 0), 0);
                });

                this.filteredEmployees = [...this.allEmployees];
            },
            error: () => console.error('Failed to load leave data')
        });
    }

    // Filter employees by search query
    filterEmployees(): void {
        if (!this.searchQuery.trim()) {
            this.filteredEmployees = [...this.allEmployees];
            return;
        }

        const query = this.searchQuery.toLowerCase();
        this.filteredEmployees = this.allEmployees.filter(emp =>
            emp.nom?.toLowerCase().includes(query) ||
            emp.prenom?.toLowerCase().includes(query) ||
            emp.email?.toLowerCase().includes(query) ||
            emp.departement?.toLowerCase().includes(query)
        );
    }

    // View attachment (Opens in new tab)
    viewAttachment(path: string | undefined): void {
        if (path) {
            window.open(this.getAttachmentUrl(path, false), '_blank');
        }
    }

    getAttachmentUrl(path: string | undefined, download: boolean = false): string {
        if (!path) return '';
        const baseUrl = `http://localhost:8082/api${path}`;
        return download ? `${baseUrl}?download=true` : baseUrl;
    }

    // Load History (Approved/Rejected)
    loadHistory(): void {
        const historyObs = this.isRHOrAdmin()
            ? this.leaveService.getAllRequests() // RH/Admin sees everything
            : this.leaveService.getApproverHistory(this.currentUserId); // Managers see what they approved/rejected

        historyObs.subscribe({
            next: (requests) => {
                this.historyRequests = requests.filter(r => r.status !== 'PENDING');
                this.filteredHistory = [...this.historyRequests];
            },
            error: () => { }
        });
    }

    // Filter History
    filterHistory(): void {
        const nameQuery = this.historySearchName.toLowerCase().trim();
        const typeQuery = this.historySearchType.toLowerCase().trim();

        this.filteredHistory = this.historyRequests.filter(r => {
            const fullName = `${r.requester?.prenom} ${r.requester?.nom}`.toLowerCase();
            const leaveType = this.getLeaveTypeLabel(r.leaveType).toLowerCase();
            const reason = (r.reason || '').toLowerCase();

            const matchesName = !nameQuery || fullName.includes(nameQuery);
            const matchesType = !typeQuery || leaveType.includes(typeQuery) || reason.includes(typeQuery);

            return matchesName && matchesType;
        });
    }

    exportToCSV(): void {
        let dataToExport = [];
        let headers = [];
        let filename = '';

        if (this.activeTab === 'team-balances') {
            headers = ['Name', 'Email', 'Department', 'Annual Balance', 'Sick Balance', 'Used Annual', 'Used Sick'];
            dataToExport = this.filteredEmployees.map(emp => [
                `${emp.prenom} ${emp.nom}`,
                emp.email,
                emp.departement || '-',
                emp.annualLeaveBalance || 0,
                emp.sickLeaveBalance || 0,
                emp.usedAnnualLeave || 0,
                emp.usedSickLeave || 0
            ]);
            filename = `SIMEG_Leave_Balances_${new Date().toISOString().split('T')[0]}.csv`;
        } else {
            const sourceList = this.activeTab === 'all-requests' || this.activeTab === 'pending' || this.activeTab === 'my-requests'
                ? (this.activeTab === 'my-requests' ? this.myRequests : (this.activeTab === 'pending' ? this.pendingApprovals : this.historyRequests))
                : this.filteredHistory;

            headers = ['ID', 'Requester', 'Type', 'Start Date', 'End Date', 'Days', 'Status', 'Reason'];
            dataToExport = sourceList.map(r => [
                r.id,
                `${r.requester?.prenom} ${r.requester?.nom}`,
                this.getLeaveTypeLabel(r.leaveType),
                r.startDate,
                r.endDate,
                r.totalDays || 0,
                r.status,
                r.reason || '-'
            ]);
            filename = `SIMEG_Leave_Requests_${this.activeTab}_${new Date().toISOString().split('T')[0]}.csv`;
        }

        if (dataToExport.length === 0) {
            this.showError('No data to export for the current view');
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + dataToExport.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        this.showSuccess('Export started successfully');
    }

    // Check if current user is the manager of a request
    isManagerOfRequest(request: LeaveRequest): boolean {
        return request.approver?.id === this.currentUserId;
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
