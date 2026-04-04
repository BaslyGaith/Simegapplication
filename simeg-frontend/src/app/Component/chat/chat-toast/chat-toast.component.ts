import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ChatsService } from '../../../Services/chats.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-chat-toast',
    standalone: true,
    imports: [CommonModule, FormsModule, MatIconModule],
    templateUrl: './chat-toast.component.html',
    styleUrls: ['./chat-toast.component.css']
})
export class ChatToastComponent implements OnInit, OnDestroy {

    isVisible = false;
    isHiding = false;
    data: any = null;
    avatarUrl: string | null = null;
    replyText = '';
    private timer: any;
    private sub: Subscription | null = null;

    constructor(private chatsService: ChatsService) { }

    ngOnInit(): void {
        this.sub = this.chatsService.chatToast$.subscribe(data => {
            this.show(data);
        });
    }

    ngOnDestroy(): void {
        if (this.sub) this.sub.unsubscribe();
        clearTimeout(this.timer);
    }

    show(data: any) {
        this.data = data;
        this.avatarUrl = data.senderAvatar || null;
        this.isVisible = true;
        this.isHiding = false;
        this.replyText = '';

        // Auto-hide after 6 seconds
        if (this.timer) clearTimeout(this.timer);
        this.timer = setTimeout(() => {
            this.close();
        }, 6000);
    }

    close() {
        this.isHiding = true;
        setTimeout(() => {
            this.isVisible = false;
            this.isHiding = false;
        }, 300); // Wait for transition
    }

    sendReply() {
        if (!this.replyText.trim() || !this.data) return;

        this.chatsService.sendMessage(this.replyText, this.data.senderId);

        // Optimistic UI/Feedback could go here
        this.close();
    }
}
