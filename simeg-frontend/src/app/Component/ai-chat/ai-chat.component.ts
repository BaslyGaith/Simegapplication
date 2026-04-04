import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AIChatService, ChatMessage, AIAction } from '../../Services/ai-chat.service';
import { trigger, transition, style, animate } from '@angular/animations';
import { TokenStorageService } from '../../Services/token.service';

import { UserService } from '../../Services/user.service';

@Component({
    selector: 'app-ai-chat',
    standalone: true,
    imports: [CommonModule, FormsModule, MatIconModule],
    templateUrl: './ai-chat.component.html',
    styleUrls: ['./ai-chat.component.css'],
    animations: [
        trigger('inOutAnimation', [
            transition(':enter', [
                style({ opacity: 0, transform: 'translateY(20px) scale(0.95)' }),
                animate('0.3s ease-out', style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
            ]),
            transition(':leave', [
                animate('0.2s ease-in', style({ opacity: 0, transform: 'translateY(20px) scale(0.95)' }))
            ])
        ])
    ]
})
export class AiChatComponent implements OnInit {
    @ViewChild('scrollMe') private myScrollContainer!: ElementRef;

    isOpen: boolean = false;
    userInput: string = '';
    isLoading: boolean = false;
    isRetrieving: boolean = false;
    messages: ChatMessage[] = [
        { role: 'model', content: 'Bonjour ! Je suis SIMEG AI. Comment puis-je vous aider dans la gestion de vos projets ou de vos équipes aujourd\'hui ?' }
    ];
    suggestedActions: AIAction[] = [];
    currentUser: any = null;

    constructor(
        private aiChatService: AIChatService,
        private tokenService: TokenStorageService,
        private userService: UserService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadUser();
    }

    loadUser() {
        const userId = this.tokenService.getUser();
        if (userId) {
            this.userService.get(userId).subscribe({
                next: (res) => this.currentUser = res,
                error: (err) => console.error('AI Chat: User load failed', err)
            });
        }
    }

    toggleChat() {
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            this.scrollToBottom();
        }
    }

    sendMessage() {
        if (!this.userInput.trim() || this.isLoading || this.isRetrieving) return;

        const userMessage = this.userInput.trim();
        this.messages.push({ role: 'user', content: userMessage });
        this.userInput = '';
        this.suggestedActions = [];
        this.scrollToBottom();

        // Start RAG (Retrieval-Augmented Generation) Flow
        this.isRetrieving = true;

        // Simulate knowledge retrieval (300-800ms) to make it feel natural
        setTimeout(() => {
            this.isRetrieving = false;
            this.isLoading = true;
            this.scrollToBottom();

            // Prepare history (limit to last 10 messages for context efficiency)
            const history = this.messages.slice(-10, -1);

            // Get User Context
            const role = this.tokenService.getRole();
            const userContext = {
                name: this.currentUser ? `${this.currentUser.prenom} ${this.currentUser.nom}` : 'Utilisateur',
                role: role || (this.currentUser ? this.currentUser.type : 'Visiteur')
            };

            this.aiChatService.sendMessage(userMessage, history, userContext).subscribe({
                next: (res) => {
                    this.messages.push({ role: 'model', content: res.response });
                    this.suggestedActions = res.suggestedActions || [];
                    this.isLoading = false;
                    this.scrollToBottom();
                },
                error: (err) => {
                    console.error(err);
                    this.messages.push({ role: 'model', content: 'Désolé, une erreur technique est survenue. Veuillez vérifier votre connexion.' });
                    this.isLoading = false;
                    this.scrollToBottom();
                }
            });
        }, 800);
    }

    handleAction(action: AIAction) {
        console.log('🤖 AI Action Triggered:', action);

        const routeMap: { [key: string]: string } = {
            'VIEW_TASKS': '/Tasks',
            'VIEW_LEAVES': '/Leave',
            'VIEW_PROJECTS': '/Project',
            'VIEW_GUIDE': '/Guide',
            'GUIDE_ME': '/Guide',
            'HELP': '/Guide',
            'VIEW_PROFILE': '/Profile',
            'VIEW_HOME': '/home',
            'VIEW_TEAMS': '/equipe',
            'VIEW_STATS': '/Statistics',
            'VIEW_CALENDAR': '/Calendar',
            'VIEW_REQUESTS': '/ParticipantTasks',
            'VIEW_ORG': '/OrgChart',
            'VIEW_USERS': '/Users',
            'VIEW_FINANCE': '/Financials',
            'VIEW_PERFORMANCE': '/Performance',
            'VIEW_HR': '/HRManagement'
        };

        let targetUrl = routeMap[action.type];

        // Handle generic 'nav' type if params are provided
        if (!targetUrl && action.type === 'nav' && action.params?.url) {
            targetUrl = action.params.url;
        }

        if (targetUrl) {
            console.log('📍 Navigating to:', targetUrl);
            this.router.navigateByUrl(targetUrl).then(success => {
                if (success) {
                    console.log('✅ Navigation successful');
                    this.isOpen = false; // Close chat window on successful navigation
                } else {
                    console.error('❌ Navigation failed to:', targetUrl);
                    // Fallback to simpler navigate if navigateByUrl fails
                    this.router.navigate([targetUrl]);
                }
            }).catch(err => {
                console.error('🚨 Routing Error:', err);
                this.router.navigate([targetUrl]);
            });
        } else {
            console.warn('⚠️ Unknown or unmapped AI action type:', action.type);
        }
    }

    private scrollToBottom(): void {
        setTimeout(() => {
            try {
                this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
            } catch (err) { }
        }, 100);
    }
}
