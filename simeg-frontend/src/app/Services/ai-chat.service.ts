import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ChatMessage {
    role: 'user' | 'model';
    content: string;
}

export interface AIChatRequest {
    message: string;
    history: ChatMessage[];
}

export interface AIAction {
    type: string;
    label: string;
    params: any;
}

export interface AIChatResponse {
    response: string;
    suggestedActions: AIAction[];
}

@Injectable({
    providedIn: 'root'
})
export class AIChatService {
    private apiUrl = `${environment.apiUrl}/AI/chat`;

    constructor(private http: HttpClient) { }

    sendMessage(message: string, history: ChatMessage[], userContext: any): Observable<AIChatResponse> {
        const body = {
            message: message,
            history: history
        };

        return this.http.post<AIChatResponse>(this.apiUrl, body);
    }



    private extractActions(text: string): AIAction[] {
        const actions: AIAction[] = [];
        if (text.toLowerCase().includes('projet')) {
            actions.push({ type: 'nav', label: 'Voir mes projets', params: { url: '/Project' } });
        }
        if (text.toLowerCase().includes('congé') || text.toLowerCase().includes('absence')) {
            actions.push({ type: 'nav', label: 'Demander un congé', params: { url: '/Leave' } });
        }
        return actions;
    }
}
