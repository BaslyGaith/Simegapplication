import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AutoSOCService, AutomationEmail, EmailStats, AutomationEmailType } from '../../../Services/autosoc.service';

@Component({
  selector: 'app-autosoc',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './autosoc.component.html',
  styleUrls: ['./autosoc.component.css']
})
export class AutosocComponent implements OnInit, OnDestroy {
  emails: AutomationEmail[] = [];
  selectedEmail: AutomationEmail | null = null;
  stats: EmailStats = {
    TRIGGERED: 0,
    RECOVERED: 0,
    ON_PREM: 0,
    MUTED: 0,
    DAILY_RECAP: 0,
    AI_CLASSIFIED: 0,
    UNKNOWN: 0,
    total: 0
  };

  // State
  isLoading = false;
  isPolling = false;
  isSeeding = false;
  selectedType: string = 'ALL';
  searchKeyword: string = '';
  notificationMessage: string = '';
  notificationType: 'success' | 'error' | 'info' = 'info';

  // Pagination
  currentPage = 0;
  pageSize = 15;
  totalElements = 0;
  totalPages = 0;

  // Auto-refresh interval
  private refreshTimer: any;

  readonly filterTypes: { key: string; label: string; icon: string; badgeClass: string }[] = [
    { key: 'ALL', label: 'All Alerts', icon: 'inbox', badgeClass: 'badge-all' },
    { key: 'TRIGGERED', label: 'Triggered', icon: 'error', badgeClass: 'badge-triggered' },
    { key: 'RECOVERED', label: 'Recovered', icon: 'check_circle', badgeClass: 'badge-recovered' },
    { key: 'ON_PREM', label: 'On-Prem', icon: 'dns', badgeClass: 'badge-onprem' },
    { key: 'MUTED', label: 'Muted', icon: 'volume_off', badgeClass: 'badge-muted' },
    { key: 'DAILY_RECAP', label: 'Daily Recap', icon: 'summarize', badgeClass: 'badge-recap' },
    { key: 'AI_CLASSIFIED', label: 'AI Classified', icon: 'psychology', badgeClass: 'badge-ai' }
  ];

  constructor(private autoSocService: AutoSOCService) {}

  ngOnInit(): void {
    this.loadData();
    // Auto-refresh every 30 seconds for live monitoring
    this.refreshTimer = setInterval(() => {
      this.loadEmails(false);
      this.loadStats();
    }, 30000);
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
    }
  }

  loadData(): void {
    this.loadEmails(true);
    this.loadStats();
  }

  loadEmails(showLoading: boolean = true): void {
    if (showLoading) {
      this.isLoading = true;
    }
    this.autoSocService.getEmails(this.currentPage, this.pageSize, this.selectedType, this.searchKeyword)
      .subscribe({
        next: (res) => {
          this.emails = res.emails || [];
          this.totalElements = res.totalElements || 0;
          this.totalPages = res.totalPages || 0;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('[AutoSOC] Error fetching emails:', err);
          this.isLoading = false;
        }
      });
  }

  loadStats(): void {
    this.autoSocService.getStats().subscribe({
      next: (res) => {
        this.stats = res;
      },
      error: (err) => {
        console.error('[AutoSOC] Error fetching stats:', err);
      }
    });
  }

  filterByType(type: string): void {
    this.selectedType = type;
    this.currentPage = 0;
    this.loadEmails();
  }

  onSearch(): void {
    this.currentPage = 0;
    this.loadEmails();
  }

  clearSearch(): void {
    this.searchKeyword = '';
    this.currentPage = 0;
    this.loadEmails();
  }

  goToPage(page: number): void {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.loadEmails();
    }
  }

  triggerPoll(): void {
    this.isPolling = true;
    this.showToast('Connecting to Outlook Automations folder...', 'info');

    this.autoSocService.triggerPoll().subscribe({
      next: (res) => {
        this.isPolling = false;
        this.showToast(res.message || 'Poll completed successfully!', 'success');
        this.loadData();
      },
      error: (err) => {
        this.isPolling = false;
        this.showToast(err.error?.message || 'Error communicating with Microsoft Graph API', 'error');
      }
    });
  }

  seedSamples(): void {
    this.isSeeding = true;
    this.autoSocService.seedSamples().subscribe({
      next: (res) => {
        this.isSeeding = false;
        this.showToast(res.message || 'Sample alerts seeded!', 'success');
        this.loadData();
      },
      error: (err) => {
        this.isSeeding = false;
        this.showToast('Failed to seed sample alerts', 'error');
      }
    });
  }

  openEmailModal(email: AutomationEmail): void {
    this.selectedEmail = email;
  }

  closeEmailModal(): void {
    this.selectedEmail = null;
  }

  copyTicket(ticketId?: string, event?: Event): void {
    if (event) event.stopPropagation();
    if (!ticketId) return;
    navigator.clipboard.writeText(ticketId).then(() => {
      this.showToast(`Ticket ${ticketId} copied to clipboard!`, 'success');
    });
  }

  getTypeBadgeClass(type: AutomationEmailType): string {
    switch (type) {
      case 'TRIGGERED': return 'badge-triggered';
      case 'RECOVERED': return 'badge-recovered';
      case 'ON_PREM': return 'badge-onprem';
      case 'MUTED': return 'badge-muted';
      case 'DAILY_RECAP': return 'badge-recap';
      case 'AI_CLASSIFIED': return 'badge-ai';
      default: return 'badge-unknown';
    }
  }

  getTypeIcon(type: AutomationEmailType): string {
    switch (type) {
      case 'TRIGGERED': return 'warning';
      case 'RECOVERED': return 'check_circle';
      case 'ON_PREM': return 'dns';
      case 'MUTED': return 'notifications_off';
      case 'DAILY_RECAP': return 'summarize';
      case 'AI_CLASSIFIED': return 'psychology';
      default: return 'help_outline';
    }
  }

  getSeverityBadgeClass(severity?: string): string {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL': return 'severity-critical';
      case 'HIGH': return 'severity-high';
      case 'MEDIUM': return 'severity-medium';
      case 'LOW': return 'severity-low';
      default: return 'severity-none';
    }
  }

  private showToast(msg: string, type: 'success' | 'error' | 'info'): void {
    this.notificationMessage = msg;
    this.notificationType = type;
    setTimeout(() => {
      this.notificationMessage = '';
    }, 4500);
  }
}
