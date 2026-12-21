import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type AutomationEmailType =
  | 'TRIGGERED'
  | 'RECOVERED'
  | 'ON_PREM'
  | 'MUTED'
  | 'DAILY_RECAP'
  | 'AI_CLASSIFIED'
  | 'UNKNOWN';

export interface AutomationEmail {
  id: number;
  outlookMessageId: string;
  subject: string;
  sender: string;
  receivedAt: string;
  bodyPreview: string;
  rawBody?: string;
  emailType: AutomationEmailType;
  emailTypeBadge: string;
  ticketId?: string;
  systemName?: string;
  severity?: string;
  createdAt: string;
}

export interface EmailPageResponse {
  emails: AutomationEmail[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export interface EmailStats {
  TRIGGERED: number;
  RECOVERED: number;
  ON_PREM: number;
  MUTED: number;
  DAILY_RECAP: number;
  AI_CLASSIFIED: number;
  UNKNOWN: number;
  total: number;
  [key: string]: number;
}

@Injectable({
  providedIn: 'root'
})
export class AutoSOCService {
  private apiUrl = `${environment.apiUrl}/v1/autosoc`;

  constructor(private http: HttpClient) {}

  getEmails(page: number = 0, size: number = 20, type?: string, keyword?: string): Observable<EmailPageResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    if (type && type !== 'ALL') {
      params = params.set('type', type);
    }
    if (keyword && keyword.trim() !== '') {
      params = params.set('keyword', keyword.trim());
    }

    return this.http.get<EmailPageResponse>(`${this.apiUrl}/emails`, { params });
  }

  getEmailById(id: number): Observable<AutomationEmail> {
    return this.http.get<AutomationEmail>(`${this.apiUrl}/emails/${id}`);
  }

  getStats(): Observable<EmailStats> {
    return this.http.get<EmailStats>(`${this.apiUrl}/emails/stats`);
  }

  triggerPoll(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/poll`, {});
  }

  seedSamples(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/seed-samples`, {});
  }
}
