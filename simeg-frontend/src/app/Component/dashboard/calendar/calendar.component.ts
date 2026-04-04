import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { FullCalendarModule } from '@fullcalendar/angular';
import { CalendarOptions, EventInput } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { Observable, forkJoin, of } from 'rxjs';
import { map, startWith, switchMap, catchError } from 'rxjs/operators';

import { TaskService } from '../../../Services/task.service';
import { LeaveRequestService } from '../../../Services/leave-request.service';
import { UserService } from '../../../Services/user.service';
import { TokenStorageService } from '../../../Services/token.service';
import { Utilisateur, OrgChartNode } from '../../../Models/utilisateur';
import { Tache } from '../../../Models/tache';
import { LeaveRequest } from '../../../Models/leave-request';
import { OrgChartService } from '../../../Services/orgchart.service';
import { CalendarExportService, TeamDTO, UserDTO } from '../../../Services/calendar-export.service';
import { EquipeService } from '../../../Services/Projet/equipe.service';

@Component({
    selector: 'app-calendar',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        FullCalendarModule,
        MatIconModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatAutocompleteModule,
        MatChipsModule,
        MatProgressBarModule,
        MatSelectModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatMenuModule,
        MatDialogModule
    ],
    templateUrl: './calendar.component.html',
    styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit {
    currentUserId: number = 0;
    userRole: string = '';
    selectedUser: Utilisateur | null = null;
    users: Utilisateur[] = [];
    filteredUsers!: Observable<Utilisateur[]>;
    userControl = new FormControl('');

    isLoading = false;
    events: EventInput[] = [];

    // Export functionality
    showExportPanel = false;
    exportType: 'user' | 'team' | 'all' = 'user';
    exportFormat: 'csv' | 'excel' = 'csv';
    exportStartDate: Date | null = null;
    exportEndDate: Date | null = null;
    selectedExportUserId: number | null = null;
    selectedExportTeamId: number | null = null;
    exportUsers: UserDTO[] = [];
    exportTeams: TeamDTO[] = [];
    isExporting = false;

    calendarOptions: CalendarOptions = {
        plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin],
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
        },
        weekends: true,
        editable: false,
        selectable: true,
        selectMirror: true,
        dayMaxEvents: true,
        eventTimeFormat: {
            hour: '2-digit',
            minute: '2-digit',
            meridiem: false
        },
        eventClick: this.handleEventClick.bind(this)
    };

    constructor(
        private taskService: TaskService,
        private leaveService: LeaveRequestService,
        private userService: UserService,
        private tokenStorage: TokenStorageService,
        private orgChartService: OrgChartService,
        private calendarExportService: CalendarExportService,
        private equipeService: EquipeService,
        private dialog: MatDialog
    ) { }

    ngOnInit(): void {
        this.currentUserId = this.tokenStorage.getUser() as number;
        this.userRole = this.tokenStorage.getRole() || '';
        console.log('CalendarComponent initialized:', { id: this.currentUserId, role: this.userRole });

        this.loadUsers();
        this.setupUserFilter();

        // Load export data if user can export
        if (this.canExport()) {
            this.loadExportData();
        }

        // Initial load for current user
        this.loadCalendarData(this.currentUserId);
    }

    loadUsers(): void {
        const canViewAll = ['ADMINISTRATEUR', 'RH', 'FINANCIAL'].includes(this.userRole);
        const canViewHierarchy = ['DIRECTOR', 'MANAGER'].includes(this.userRole);

        if (canViewAll) {
            this.userService.getAll().subscribe(users => {
                this.users = users;
            });
        } else if (canViewHierarchy) {
            this.orgChartService.getNode(this.currentUserId).subscribe({
                next: (tree) => {
                    this.users = this.flattenTree(tree);
                },
                error: (err) => console.error('Error loading hierarchy:', err)
            });
        }
    }

    refresh(): void {
        if (this.selectedUser && this.selectedUser.id) {
            this.loadCalendarData(this.selectedUser.id);
        } else {
            this.loadCalendarData(this.currentUserId);
        }
    }

    loadExportData(): void {
        console.log('Loading export data for role:', this.userRole);
        this.calendarExportService.getUsers().subscribe({
            next: (users) => {
                console.log('Export users loaded:', users.length);
                this.exportUsers = users;
            },
            error: (err) => {
                console.error('Error loading export users:', err);
                if (err.status === 403 || err.status === 401) {
                    alert('Permission denied while loading users list. Your role (' + this.userRole + ') might not be authorized.');
                }
            }
        });

        this.calendarExportService.getTeams().subscribe({
            next: (teams) => {
                console.log('Export teams loaded:', teams.length);
                this.exportTeams = teams;
            },
            error: (err) => {
                console.error('Error loading export teams:', err);
                if (err.status === 403 || err.status === 401) {
                    alert('Permission denied while loading teams list.');
                }
            }
        });
    }

    private flattenTree(node: OrgChartNode): Utilisateur[] {
        let list: Utilisateur[] = [];
        const user: Utilisateur = {
            id: node.id,
            nom: node.nom,
            prenom: node.prenom,
            poste: node.poste,
            type: node.type,
            email: node.email,
            profileImage: node.profileImage,
            departement: node.departement,
            status: node.status
        };
        list.push(user);

        if (node.subordinates && node.subordinates.length > 0) {
            node.subordinates.forEach(sub => {
                list = [...list, ...this.flattenTree(sub)];
            });
        }
        return list;
    }

    setupUserFilter(): void {
        this.filteredUsers = this.userControl.valueChanges.pipe(
            startWith(''),
            map(value => {
                const name = typeof value === 'string' ? value : '';
                return name ? this._filterUsers(name) : this.users.slice();
            })
        );
    }

    private _filterUsers(name: string): Utilisateur[] {
        const filterValue = name.toLowerCase();
        return this.users.filter(user =>
            ((user.nom || '').toLowerCase().includes(filterValue)) ||
            ((user.prenom || '').toLowerCase().includes(filterValue))
        );
    }

    onUserSelected(event: MatAutocompleteSelectedEvent): void {
        const user = event.option.value as Utilisateur;
        this.selectedUser = user;
        if (user.id) {
            this.loadCalendarData(user.id);
        }
    }

    displayUser(user: Utilisateur): string {
        return user ? `${user.prenom} ${user.nom}` : '';
    }

    loadCalendarData(userId: number): void {
        this.isLoading = true;
        this.events = [];

        forkJoin({
            tasks: this.taskService.getTasksByUserId(userId).pipe(catchError(() => of([]))),
            leaves: this.leaveService.getUserCalendar(userId).pipe(catchError(() => of([])))
        }).subscribe(({ tasks, leaves }) => {
            this.processTasks(tasks, leaves);
            this.processLeaves(leaves);
            this.calendarOptions = { ...this.calendarOptions, events: this.events };
            this.isLoading = false;
        });
    }

    processTasks(tasks: Tache[], leaves: LeaveRequest[] = []): void {
        const approvedLeaves = leaves.filter(l => l.status === 'APPROVED');

        tasks.forEach(task => {
            if (task.dateDebut && task.dateFin) {
                // Initialize segments with the full task duration
                let taskSegments: { start: string, end: string }[] = [{
                    start: this.normalizeDate(task.dateDebut),
                    end: this.normalizeDate(task.dateFin)
                }];

                // For each approved leave, check and split any overlapping task segments
                approvedLeaves.forEach(leave => {
                    const lStart = this.normalizeDate(leave.startDate);
                    const lEnd = this.normalizeDate(leave.endDate);

                    let nextSegments: { start: string, end: string }[] = [];

                    taskSegments.forEach(segment => {
                        // Check for overlap: segment start <= leave end AND segment end >= leave start
                        if (segment.start <= lEnd && segment.end >= lStart) {
                            // 1. Part before leave
                            if (segment.start < lStart) {
                                // Original segment started before this leave
                                nextSegments.push({ start: segment.start, end: lStart });
                            }

                            // 2. Part after leave
                            const afterStart = this.addDays(lEnd, 1);
                            if (afterStart <= segment.end) {
                                // Original segment continues after this leave
                                nextSegments.push({ start: afterStart, end: segment.end });
                            }
                        } else {
                            // No overlap with this leave, keep the segment as is
                            nextSegments.push(segment);
                        }
                    });
                    taskSegments = nextSegments;
                });

                const projectPrefix = task.projet?.projectName ? `[${task.projet.projectName}] ` : '';

                // Add all segments as separate events to the calendar
                taskSegments.forEach((segment, index) => {
                    this.events.push({
                        id: `task-${task.id}-${index}`,
                        title: `📝 ${projectPrefix}${task.nom}${taskSegments.length > 1 ? ` (Part ${index + 1})` : ''}`,
                        start: segment.start,
                        end: segment.end,
                        backgroundColor: this.getTaskColor(task.priority, task.status),
                        borderColor: this.getTaskColor(task.priority, task.status),
                        allDay: true,
                        extendedProps: {
                            type: 'task',
                            status: task.status,
                            priority: task.priority,
                            project: task.projet?.projectName,
                            originalId: task.id
                        }
                    });
                });
            }
        });
    }

    private normalizeDate(date: any): string {
        if (!date) return '';
        if (typeof date === 'string') return date.split('T')[0];
        if (date instanceof Date) return date.toISOString().split('T')[0];
        // If it's an object from backend like [2023, 10, 4]
        if (Array.isArray(date)) {
            const y = date[0];
            const m = String(date[1]).padStart(2, '0');
            const d = String(date[2]).padStart(2, '0');
            return `${y}-${m}-${d}`;
        }
        return '';
    }

    private addDays(dateStr: string, days: number): string {
        const result = new Date(dateStr);
        result.setDate(result.getDate() + days);
        return result.toISOString().split('T')[0];
    }

    processLeaves(leaves: LeaveRequest[]): void {
        const approved = leaves.filter(l => l.status === 'APPROVED');
        if (approved.length === 0) return;

        // Sort by start date to facilitate merging
        approved.sort((a, b) => {
            const dateA = new Date(this.normalizeDate(a.startDate)).getTime();
            const dateB = new Date(this.normalizeDate(b.startDate)).getTime();
            return dateA - dateB;
        });

        // Merge overlapping or consecutive leave periods to ensure "only one" leave block is shown
        const mergedLeaves: any[] = [];
        let currentGroup: any = null;

        approved.forEach(leave => {
            const start = this.normalizeDate(leave.startDate);
            const end = this.normalizeDate(leave.endDate);

            if (!currentGroup) {
                currentGroup = {
                    id: leave.id,
                    startDate: start,
                    endDate: end,
                    type: leave.leaveType,
                    reason: leave.reason,
                    allTypes: [leave.leaveType]
                };
            } else {
                // If this leave starts before or exactly when the current group ends, merge it
                if (start <= currentGroup.endDate) {
                    if (end > currentGroup.endDate) {
                        currentGroup.endDate = end;
                    }
                    if (!currentGroup.allTypes.includes(leave.leaveType)) {
                        currentGroup.allTypes.push(leave.leaveType);
                    }
                } else {
                    mergedLeaves.push(currentGroup);
                    currentGroup = {
                        id: leave.id,
                        startDate: start,
                        endDate: end,
                        type: leave.leaveType,
                        reason: leave.reason,
                        allTypes: [leave.leaveType]
                    };
                }
            }
        });

        if (currentGroup) {
            mergedLeaves.push(currentGroup);
        }

        mergedLeaves.forEach(group => {
            const title = group.allTypes.length > 1 ? `🌴 ${group.allTypes.join(' + ')}` : `🌴 ${group.type}`;

            // IMPORTANT: For all-day events in FullCalendar, the 'end' date is EXCLUSIVE.
            // We must add 1 day to the end date to show it fully.
            const endDateExclusive = this.addDays(group.endDate, 1);

            this.events.push({
                id: `leave-merged-${group.id}`,
                title: title,
                start: group.startDate,
                end: endDateExclusive,
                backgroundColor: '#10b981',
                borderColor: '#10b981',
                allDay: true,
                extendedProps: {
                    type: 'leave',
                    reason: group.reason,
                    isMerged: group.allTypes.length > 1
                }
            });
        });
    }

    handleEventClick(clickInfo: any): void {
        const props = clickInfo.event.extendedProps;
        if (props.type === 'task' && props.originalId) {
            const taskId = props.originalId;
            const currentStatus = props.status;

            // Determine new status and confirmation message
            const isResolved = currentStatus === 'RESOLVED' || currentStatus === 'Resolved';
            const newStatus = isResolved ? 'OPEN' : 'RESOLVED';
            const action = isResolved ? 'rouvrir' : 'valider';

            if (confirm(`Voulez-vous vraiment ${action} ce rendez-vous / tâche ?`)) {
                this.isLoading = true;
                this.taskService.get(taskId).subscribe({
                    next: (task: Tache) => {
                        task.status = newStatus;
                        this.taskService.Update(taskId, task).subscribe({
                            next: () => {
                                this.isLoading = false;
                                // Update user feedback locally or refresh
                                this.refresh();
                                alert(`Rendez-vous ${isResolved ? 'rouvert' : 'validé'} avec succès !`);
                            },
                            error: (err) => {
                                console.error('Error updating task:', err);
                                this.isLoading = false;
                                alert('Erreur lors de la mise à jour du statut.');
                            }
                        });
                    },
                    error: (err) => {
                        console.error('Error fetching task details:', err);
                        this.isLoading = false;
                        alert('Impossible de récupérer les détails de la tâche.');
                    }
                });
            }
        }
    }

    getTaskColor(priority: string, status?: string): string {
        if (status === 'RESOLVED' || status === 'Resolved') {
            return '#10b981'; // Green for validated/resolved
        }

        switch (priority.toUpperCase()) {
            case 'HIGH': return '#ef4444';
            case 'MEDIUM': return '#f59e0b';
            case 'LOW': return '#3b82f6';
            default: return '#64748b';
        }
    }

    canViewTeam(): boolean {
        return ['ADMINISTRATEUR', 'RH', 'DIRECTOR', 'MANAGER', 'FINANCIAL'].includes(this.userRole);
    }

    canExport(): boolean {
        const role = this.userRole?.toUpperCase();
        return ['ADMINISTRATEUR', 'RH', 'FINANCIAL'].includes(role);
    }

    resetToMyCalendar(): void {
        this.selectedUser = null;
        this.userControl.setValue('');
        this.loadCalendarData(this.currentUserId);
    }

    // ============ Export Functionality ============

    toggleExportPanel(): void {
        this.showExportPanel = !this.showExportPanel;
    }

    closeExportPanel(): void {
        this.showExportPanel = false;
        this.resetExportForm();
    }

    resetExportForm(): void {
        this.exportType = 'user';
        this.exportFormat = 'csv';
        this.exportStartDate = null;
        this.exportEndDate = null;
        this.selectedExportUserId = null;
        this.selectedExportTeamId = null;
    }

    formatDate(date: Date | null): string | undefined {
        if (!date) return undefined;
        return date.toISOString().split('T')[0];
    }

    executeExport(): void {
        if (!this.isExportValid()) return;

        this.isExporting = true;
        const start = this.formatDate(this.exportStartDate);
        const end = this.formatDate(this.exportEndDate);

        let exportObs: Observable<Blob>;

        if (this.exportType === 'user' && this.selectedExportUserId) {
            exportObs = this.calendarExportService.exportUserCalendar(this.selectedExportUserId, this.exportFormat, start, end);
        } else if (this.exportType === 'team' && this.selectedExportTeamId) {
            exportObs = this.calendarExportService.exportTeamCalendar(this.selectedExportTeamId, this.exportFormat, start, end);
        } else {
            exportObs = this.calendarExportService.exportAllCalendars(this.exportFormat, start, end);
        }

        exportObs.subscribe({
            next: (blob) => {
                const filename = this.exportType === 'user' ? `calendar_user_${this.selectedExportUserId}` :
                    (this.exportType === 'team' ? `calendar_team_${this.selectedExportTeamId}` : `calendar_all_${new Date().toISOString().split('T')[0]}`);
                this.calendarExportService.downloadFile(blob, filename, this.exportFormat);
                this.isExporting = false;
                this.closeExportPanel();
            },
            error: (err) => {
                console.error('Export failed:', err);
                this.isExporting = false;
                alert('Export failed. Please try again.');
            }
        });
    }

    isExportValid(): boolean {
        if (this.exportType === 'user') {
            return this.selectedExportUserId !== null;
        } else if (this.exportType === 'team') {
            return this.selectedExportTeamId !== null;
        }
        return true; // For 'all' users
    }

    // Quick export for current view
    quickExportCurrentUser(format: 'csv' | 'excel'): void {
        this.isExporting = true;
        this.calendarExportService.exportUserCalendar(this.currentUserId, format).subscribe({
            next: (blob) => {
                this.calendarExportService.downloadFile(blob, `my_calendar`, format);
                this.isExporting = false;
            },
            error: (err) => {
                console.error('Quick export failed:', err);
                this.isExporting = false;
                alert('Quick export failed.');
            }
        });
    }
}
