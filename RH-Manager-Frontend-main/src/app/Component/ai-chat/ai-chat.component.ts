import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AIChatService, ChatMessage, AIAction } from '../../Services/ai-chat.service';
import { trigger, transition, style, animate } from '@angular/animations';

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
    messages: ChatMessage[] = [
        { role: 'model', content: 'Bonjour ! Je suis SIMEG AI. Comment puis-je vous aider dans la gestion de vos projets ou de vos équipes aujourd\'hui ?' }
    ];
    suggestedActions: AIAction[] = [];

    constructor(private aiChatService: AIChatService) { }

    ngOnInit(): void { }

    toggleChat() {
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            this.scrollToBottom();
        }
    }

    sendMessage() {
        if (!this.userInput.trim() || this.isLoading) return;

        const userMessage = this.userInput.trim();
        this.messages.push({ role: 'user', content: userMessage });
        this.userInput = '';
        this.isLoading = true;
        this.suggestedActions = [];

        this.scrollToBottom();

        // Prepare history (limit to last 10 messages for context efficiency)
        const history = this.messages.slice(-10, -1);

        this.aiChatService.sendMessage(userMessage, history).subscribe({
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
    }

    handleAction(action: AIAction) {
        // For now, redirect or log. In real implementation, trigger specific methods
        console.log('Performing action:', action);
        // You can emit an event or call another service here
    }

    private scrollToBottom(): void {
        setTimeout(() => {
            try {
                this.myScrollContainer.nativeElement.scrollTop = this.myScrollContainer.nativeElement.scrollHeight;
            } catch (err) { }
        }, 100);
    }
}
