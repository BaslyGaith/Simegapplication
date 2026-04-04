import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { OrgChartService } from '../../../../Services/orgchart.service';
import { OrgChartNode } from '../../../../Models/utilisateur';
import { AddSubordinateDialogComponent } from './add-subordinate-dialog/add-subordinate-dialog.component';
import { PresenceService } from '../../../../Services/presence.service';
import { TokenStorageService } from '../../../../Services/token.service';
import { LeaveRequestService } from '../../../../Services/leave-request.service';
import { ChatsService } from '../../../../Services/chats.service';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-org-chart',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatIconModule,
        MatTooltipModule,
        MatButtonModule,
        MatDialogModule,
        MatSnackBarModule
    ],
    templateUrl: './org-chart.component.html',
    styleUrl: './org-chart.component.css'
})
export class OrgChartComponent implements OnInit {

    // Current selected person (whose subordinates we're viewing)
    currentNode: OrgChartNode | null = null;

    // Hierarchy path from root to current node
    hierarchyPath: OrgChartNode[] = [];

    // Full tree for reference
    orgTree: OrgChartNode | null = null;

    loading: boolean = true;
    error: string = '';

    searchQuery: string = '';
    searchResults: OrgChartNode[] = [];
    showSearchResults: boolean = false;

    // Cache for presence status: userId -> status ('online', 'away', 'offline')
    presenceCache: { [key: number]: string } = {};

    // Cache for leave info: userId -> leave object
    leaveCache: { [key: number]: any } = {};

    isAdmin: boolean = false;

    constructor(
        private orgChartService: OrgChartService,
        private dialog: MatDialog,
        private snackBar: MatSnackBar,
        private presenceService: PresenceService,
        private tokenStorageService: TokenStorageService,
        private leaveRequestService: LeaveRequestService,
        private chatsService: ChatsService
    ) { }

    ngOnInit(): void {
        const role = this.tokenStorageService.getRole();
        // Allow both Admins and HR to manage the organization
        this.isAdmin = (role === 'ADMINISTRATEUR' || role === 'RH');
        this.loadOrgTree();
    }

    loadOrgTree(): void {
        this.loading = true;
        this.error = '';

        this.orgChartService.getOrgTree().subscribe({
            next: (tree) => {
                this.orgTree = tree;
                this.currentNode = tree;
                this.hierarchyPath = [tree];
                this.loading = false;

                // Fetch presence for the initial view
                this.batchFetchPresence([tree]);
                if (tree.subordinates) {
                    this.batchFetchPresence(tree.subordinates);
                }
            },
            error: (err) => {
                console.error('Error loading org tree:', err);
                this.error = 'Failed to load organization chart';
                this.loading = false;
            }
        });
    }

    /**
     * Search for users in the hierarchy
     */
    onSearch(): void {
        if (!this.searchQuery || !this.orgTree) {
            this.searchResults = [];
            this.showSearchResults = false;
            return;
        }

        const query = this.searchQuery.toLowerCase();
        this.searchResults = [];
        this.searchRecursive(this.orgTree, query);
        this.showSearchResults = true;
    }

    private searchRecursive(node: OrgChartNode, query: string): void {
        const fullName = `${node.prenom} ${node.nom}`.toLowerCase();
        if (fullName.includes(query) || node.email?.toLowerCase().includes(query)) {
            this.searchResults.push(node);
        }

        if (node.subordinates) {
            node.subordinates.forEach(sub => this.searchRecursive(sub, query));
        }
    }

    /**
     * Navigate to a user from search results
     */
    selectSearchResult(user: OrgChartNode): void {
        this.searchQuery = '';
        this.showSearchResults = false;

        // Use the backend to get the full path to this user
        this.orgChartService.getHierarchyPath(user.id).subscribe({
            next: (path) => {
                if (path && path.length > 0) {
                    this.hierarchyPath = path;
                    this.currentNode = path[path.length - 1]; // The user themselves
                    this.viewSubordinates(this.currentNode);

                    // Fetch presence for the path
                    this.batchFetchPresence(path);
                }
            },
            error: () => {
                this.snackBar.open('Failed to navigate to user', '❌', { duration: 3000 });
            }
        });
    }

    /**
     * Open profile details dialog
     */
    openProfileDetails(user: OrgChartNode): void {
        import('./profile-details-dialog/profile-details-dialog.component')
            .then(({ ProfileDetailsDialogComponent }) => {
                this.dialog.open(ProfileDetailsDialogComponent, {
                    data: { user },
                    width: '350px'
                });
            });
    }

    /**
     * Navigate to a person's subordinates (drill down)
     */
    viewSubordinates(node: OrgChartNode): void {
        this.orgChartService.getNode(node.id).subscribe({
            next: (fullNode) => {
                this.currentNode = fullNode;

                // Update hierarchy path logic
                const existingIndex = this.hierarchyPath.findIndex(p => p.id === node.id);
                if (existingIndex >= 0) {
                    this.hierarchyPath = this.hierarchyPath.slice(0, existingIndex + 1);
                } else {
                    const parent = this.hierarchyPath[this.hierarchyPath.length - 1];
                    if (parent && node.supervisorId === parent.id) {
                        this.hierarchyPath.push(fullNode);
                    } else {
                        if (!this.hierarchyPath.find(p => p.id === fullNode.id)) {
                            this.hierarchyPath.push(fullNode);
                        }
                    }
                }

                // Fetch presence for the new path & subordinates
                this.batchFetchPresence(this.hierarchyPath);
                if (fullNode.subordinates) {
                    this.batchFetchPresence(fullNode.subordinates);
                }
            },
            error: () => {
                this.snackBar.open('Failed to load project team members', '❌', { duration: 3000 });
            }
        });
    }

    /**
     * Navigate to a specific person in the hierarchy path
     */
    navigateToPath(index: number): void {
        const node = this.hierarchyPath[index];
        this.viewSubordinates(node); // Reuse logic
    }

    /**
     * Open dialog to add or reassign a subordinate
     */
    openAddSubordinateDialog(supervisor: OrgChartNode, mode: 'ASSIGNED_ONLY' | 'UNASSIGNED_ONLY' | 'ALL' = 'ALL'): void {
        const dialogRef = this.dialog.open(AddSubordinateDialogComponent, {
            width: '450px',
            data: {
                supervisorId: supervisor.id,
                supervisorName: `${supervisor.prenom} ${supervisor.nom}`,
                mode: mode
            }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result === 'success') {
                this.snackBar.open('Member added successfully', '✅', {
                    duration: 3000,
                    horizontalPosition: 'right',
                    verticalPosition: 'top'
                });
                if (this.currentNode) {
                    this.viewSubordinates(this.currentNode);
                }
            }
        });
    }

    /**
     * Remove a person from the hierarchy
     */
    removeFromHierarchy(node: OrgChartNode): void {
        import('./confirm-remove-dialog/confirm-remove-dialog.component')
            .then(({ ConfirmRemoveDialogComponent }) => {
                const dialogRef = this.dialog.open(ConfirmRemoveDialogComponent, {
                    width: '400px',
                    data: { name: `${node.prenom} ${node.nom}` }
                });

                dialogRef.afterClosed().subscribe(result => {
                    if (result === true) {
                        this.executeRemoval(node);
                    }
                });
            });
    }

    private executeRemoval(node: OrgChartNode): void {
        this.orgChartService.removeFromSupervisor(node.id).subscribe({
            next: () => {
                this.snackBar.open('Person removed from hierarchy', '✅', {
                    duration: 3000,
                    horizontalPosition: 'right',
                    verticalPosition: 'top'
                });
                if (this.currentNode) {
                    this.viewSubordinates(this.currentNode);
                }
            },
            error: () => {
                this.snackBar.open('Failed to remove from hierarchy', '❌', { duration: 3000 });
            }
        });
    }

    /**
     * Get initials from a name
     */
    getInitials(node: OrgChartNode): string {
        const first = node.prenom?.charAt(0) || '';
        const last = node.nom?.charAt(0) || '';
        return (first + last).toUpperCase();
    }

    /**
     * Get full name formatted like MS Teams (LASTNAME, Firstname)
     */
    getDisplayName(node: OrgChartNode): string {
        const nom = node.nom ? node.nom.toUpperCase() : '';
        return `${node.prenom} ${nom}`;
    }

    /**
     * Helper to fetch presence for a list of nodes
     */
    batchFetchPresence(nodes: OrgChartNode[]): void {
        this.batchFetchLeaves(nodes); // Also fetch leaves
        nodes.forEach(node => {
            this.presenceService.getPresenceByUser(node.id).subscribe({
                next: (data: any) => {
                    if (Array.isArray(data)) {
                        const today = new Date();
                        const yesterday = new Date();
                        yesterday.setDate(today.getDate() - 1);

                        const isSameDay = (p: any, target: Date) => {
                            if (!p.date) return false;
                            let pDate: Date;
                            if (Array.isArray(p.date)) {
                                pDate = new Date(p.date[0], p.date[1] - 1, p.date[2]);
                            } else {
                                pDate = new Date(p.date);
                            }
                            return pDate.getDate() === target.getDate() &&
                                pDate.getMonth() === target.getMonth() &&
                                pDate.getFullYear() === target.getFullYear();
                        };

                        const todayRecord = data.find(p => isSameDay(p, today));
                        const yesterdayRecord = data.find(p => isSameDay(p, yesterday));

                        if (todayRecord) {
                            this.presenceCache[node.id] = 'online'; // Mapped to Available
                        } else if (yesterdayRecord) {
                            this.presenceCache[node.id] = 'away';
                        } else {
                            this.presenceCache[node.id] = 'offline';
                        }
                    } else {
                        // Single object or null
                        const presenceData = data as any;
                        if (presenceData && presenceData.status) {
                            this.presenceCache[node.id] = presenceData.status;
                        } else {
                            this.presenceCache[node.id] = 'offline';
                        }
                    }
                },
                error: () => {
                    // Fail silently, fallback to existing logic
                }
            });
        });
    }

    batchFetchLeaves(nodes: OrgChartNode[]): void {
        nodes.forEach(node => {
            this.leaveRequestService.getUserCalendar(node.id).subscribe(leaves => {
                const today = new Date();
                const todayLeave = leaves.find(l => {
                    if (l.status !== 'APPROVED') return false;
                    const start = new Date(l.startDate);
                    const end = new Date(l.endDate);
                    return today >= start && today <= end;
                });
                if (todayLeave) {
                    this.leaveCache[node.id] = todayLeave;
                }
            });
        });
    }

    isOnLeave(user: OrgChartNode): boolean {
        return !!this.leaveCache[user.id];
    }

    getLeaveReturnDate(user: OrgChartNode): string {
        const leave = this.leaveCache[user.id];
        if (!leave || !leave.endDate) return '';
        const date = new Date(leave.endDate);
        // Add 1 day if it was a full day leave to show real return date? 
        // Or just show "Until Feb 12"
        return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    }

    openChat(user: OrgChartNode): void {
        this.chatsService.triggerOpenChat(user.id);
        this.snackBar.open(`Opening chat with ${user.prenom}...`, '💬', { duration: 2000 });
    }

    getBranchPresence(node: OrgChartNode): { online: number, total: number } {
        let online = 0;
        if (node.subordinates) {
            node.subordinates.forEach(sub => {
                if (this.getPresenceStatus(sub) === 'online') online++;
            });
        }
        return { online, total: node.subordinateCount || 0 };
    }

    getPresenceStatus(user: OrgChartNode): string {
        // 1. Priority: Active Socket Connection (Real-time isOnline)
        if (user.isOnline) return 'online';

        // 2. Cache from Presence Service (Today's check-ins)
        if (this.presenceCache[user.id] && this.presenceCache[user.id] !== 'offline') {
            return this.presenceCache[user.id];
        }

        // 3. Last Login Check
        if (user.lastLogin) {
            let lastLoginDate: Date;
            if (Array.isArray(user.lastLogin)) {
                const d = user.lastLogin as any;
                lastLoginDate = new Date(d[0], d[1] - 1, d[2], d[3] || 0, d[4] || 0);
            } else {
                lastLoginDate = new Date(user.lastLogin);
            }
            const today = new Date();
            const yesterday = new Date();
            yesterday.setDate(today.getDate() - 1);

            if (lastLoginDate.getDate() === today.getDate() &&
                lastLoginDate.getMonth() === today.getMonth() &&
                lastLoginDate.getFullYear() === today.getFullYear()) {
                // If it was more than 1 hour ago today, marked as away
                const diffMs = today.getTime() - lastLoginDate.getTime();
                const diffMins = Math.floor(diffMs / 60000);
                if (diffMins > 60) return 'away';
                return 'online';
            }

            if (lastLoginDate.getDate() === yesterday.getDate() &&
                lastLoginDate.getMonth() === yesterday.getMonth() &&
                lastLoginDate.getFullYear() === yesterday.getFullYear()) {
                return 'away';
            }
        }

        return 'offline';
    }

    getStatusTooltip(user: OrgChartNode): string {
        const status = this.getPresenceStatus(user);
        switch (status) {
            case 'online': return 'Disponible • En ligne';
            case 'away': return 'Inactif • Déconnecté ou en pause';
            case 'offline': return 'Hors ligne • Session fermée';
            default: return 'Statut inconnu';
        }
    }
}
