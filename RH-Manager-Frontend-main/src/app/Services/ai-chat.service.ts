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
    private apiKey = environment.geminiApiKey;
    private apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`;

    private systemInstruction = `
        Tu es SIMEG AI, l'assistant intelligent de SIMEG ERP (Entreprise Resource Planning).
        Ton rôle est d'aider les employés et les gestionnaires sur les points suivants :
        1. Gestion de projets : Expliquer comment créer des tâches, suivre l'avancement, gérer les équipes.
        2. Ressources Humaines : Répondre aux questions sur les congés, la performance, les feedbacks 360°.
        3. Finance : Aider à comprendre les métriques de base (revenus, dépenses) si l'utilisateur a les droits.
        4. Support : Guider les utilisateurs dans l'interface du dashboard.
        
        Sois professionnel, concis et encourageant. Si tu ne connais pas une information spécifique à l'entreprise, rappelle que tu es un assistant IA et conseille de contacter le département RH ou l'administrateur.
    `;

    constructor(private http: HttpClient) { }

    sendMessage(message: string, history: ChatMessage[]): Observable<AIChatResponse> {
        // Convert internal history format to Gemini format
        const contents = history.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }]
        }));

        // Add current message
        contents.push({
            role: 'user',
            parts: [{ text: message }]
        });

        const body = {
            contents: contents,
            systemInstruction: {
                parts: [{ text: this.systemInstruction }]
            },
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 1024,
            }
        };

        return this.http.post<any>(this.apiUrl, body).pipe(
            map(res => {
                const aiResponse = res.candidates[0].content.parts[0].text;
                // Parse potential JSON-like actions if the AI provides them (optional advanced feature)
                return {
                    response: aiResponse,
                    suggestedActions: this.extractActions(aiResponse)
                };
            })
        );
    }

    private extractActions(text: string): AIAction[] {
        const actions: AIAction[] = [];
        if (text.toLowerCase().includes('projet')) {
            actions.push({ type: 'nav', label: 'Voir mes projets', params: { url: '/Dashboard/Project' } });
        }
        if (text.toLowerCase().includes('congé') || text.toLowerCase().includes('absence')) {
            actions.push({ type: 'nav', label: 'Demander un congé', params: { url: '/Dashboard/Leave' } });
        }
        return actions;
    }
}
