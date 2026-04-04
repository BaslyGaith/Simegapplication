import { Component, ElementRef, ViewChild, OnInit, AfterViewChecked } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { MatIcon } from "@angular/material/icon";
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ChatsService } from "../../Services/chats.service";
import { TokenStorageService } from "../../Services/token.service";
import { UserService } from "../../Services/user.service";
import { Utilisateur } from "../../Models/utilisateur";

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    MatIcon,
    MatMenuModule,
    MatButtonModule,
    MatSnackBarModule
  ],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesArea') private messagesArea!: ElementRef;

  messages: any[] = [];
  disc: any[] = [];
  listUsers: Utilisateur[] = [];
  contacts: any[] = [];
  text: string = '';
  isVisible: boolean = false;
  user!: Utilisateur;
  selectedContact: number = 0;
  currentUserId!: number;
  lastMessagesMap: Map<number, any> = new Map();

  searchTerm: string = '';
  hasUnread: boolean = false;
  unreadCount: number = 0;
  unreadMap: Map<number, number> = new Map();
  emojis = ['😀', '😂', '😍', '🔥', '👍', '👎', '🎉', '❤️', '😭', '😮', '😡', '✅'];

  private notificationAudio = new Audio("data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU...");
  private previousMessageCount: number = -1;
  reciverIde: number | null = null;

  constructor(
    private chatService: ChatsService,
    private tokenService: TokenStorageService,
    private userService: UserService,
    private snackBar: MatSnackBar,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit(): void {
    const storedId = localStorage.getItem("user_id");
    this.currentUserId = storedId ? Number(storedId) : 0;

    const authId = this.tokenService.getUser();
    if (authId) {
      this.userService.get(authId).subscribe((res: Utilisateur) => {
        this.user = res;
        if (this.user) this.user.id = Number(this.user.id);
        this.loadContacts();
      });
    }

    this.chatService.getMessages().subscribe((messages: any[]) => {
      this.messages = messages.filter((message: any) =>
        Number(message.from) === this.currentUserId || Number(message.to) === this.currentUserId
      );

      if (this.messages.length > 0) {
        this.updateLastMessagesMap(this.messages);
      }

      if (this.messages.length > this.previousMessageCount) {
        const lastMsg = this.messages[this.messages.length - 1];

        if (this.reciverIde && this.disc) {
          const recId = Number(this.reciverIde);
          const senderId = Number(lastMsg.from);
          const toId = Number(lastMsg.to);

          const isRelevant = (senderId === this.currentUserId && toId === recId) ||
            (senderId === recId && toId === this.currentUserId);

          if (isRelevant) {
            const newDiscMsg = {
              ...lastMsg,
              content: lastMsg.text || lastMsg.content,
              senderId: senderId,
              timestamp: lastMsg.timestamp || new Date()
            };

            const alreadyExists = this.disc.some((m: any) =>
              (m.content === newDiscMsg.content) &&
              (Math.abs(new Date(m.timestamp).getTime() - new Date(newDiscMsg.timestamp).getTime()) < 2000)
            );

            if (!alreadyExists) {
              this.disc.push(newDiscMsg);
              setTimeout(() => this.scrollToBottom(), 100);
            }
          }
        }

        if (Number(lastMsg.to) === this.currentUserId) {
          if (Number(lastMsg.from) !== this.currentUserId) {
            this.playNotificationSound();
          }

          if (!this.isVisible) {
            this.hasUnread = true;
            this.unreadCount++;
            const sId = Number(lastMsg.from);
            this.unreadMap.set(sId, (this.unreadMap.get(sId) || 0) + 1);

            const sender = this.listUsers.find(u => Number(u.id) === sId);
            const sName = sender ? `${sender.prenom} ${sender.nom}` : 'Utilisateur';

            let snackBarRef = this.snackBar.open(`Nouveau message de ${sName}`, 'Ouvrir', {
              duration: 4000,
              panelClass: ['chat-notification']
            });

            snackBarRef.onAction().subscribe(() => {
              this.isVisible = true; // Ensure visibility is true
              this.getMessagesBetweenUsers(sId);
            });
          }
        }
      }
      this.previousMessageCount = this.messages.length;
      this.scrollToBottom();
    });

    this.loadUser();

    this.chatService.openChat$.subscribe(id => {
      this.openChatWindow();
      this.getMessagesBetweenUsers(Number(id));
    });
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  get filteredUsers(): Utilisateur[] {
    let users = [...this.listUsers];

    // Filter by search term
    if (this.searchTerm) {
      const lowerTerm = this.searchTerm.toLowerCase();
      users = users.filter(u =>
        (u.nom && u.nom.toLowerCase().includes(lowerTerm)) ||
        (u.prenom && u.prenom.toLowerCase().includes(lowerTerm))
      );
    }

    // Sort by last message timestamp (Messenger style)
    return users.sort((a, b) => {
      const msgA = this.lastMessagesMap.get(Number(a.id));
      const msgB = this.lastMessagesMap.get(Number(b.id));

      const timeA = msgA ? Number(msgA.timestamp) : 0;
      const timeB = msgB ? Number(msgB.timestamp) : 0;

      return timeB - timeA; // Descending order: newest first
    });
  }

  private updateLastMessagesMap(messages: any[]): void {
    messages.forEach((msg: any) => {
      const fromId = Number(msg.from || msg.senderId || msg.sender?.id);
      const toId = Number(msg.to || msg.receiverId || msg.receiver?.id);

      if (!fromId || !toId) return;

      // We only care about messages involving the current user
      const contactId = fromId === this.currentUserId ? toId : fromId;
      if (contactId === this.currentUserId) return; // Should not happen 

      const existing = this.lastMessagesMap.get(contactId);
      if (!existing || Number(msg.timestamp) > Number(existing.timestamp)) {
        this.lastMessagesMap.set(contactId, msg);
      }
    });
  }

  getLastMessage(userId?: number): string {
    if (!userId) return '';
    const msg = this.lastMessagesMap.get(Number(userId));
    if (!msg) return 'No messages yet';

    const prefix = Number(msg.from) === this.currentUserId ? 'You: ' : '';
    const content = msg.text || msg.content || '';
    return prefix + (content.length > 25 ? content.substring(0, 22) + '...' : content);
  }

  resolveImage(imageSource: string | undefined): SafeUrl | null {
    if (!imageSource || imageSource.trim().length < 10) return null;
    if (imageSource.startsWith('data:image') || imageSource.startsWith('http')) {
      return this.sanitizer.bypassSecurityTrustUrl(imageSource);
    }
    return this.sanitizer.bypassSecurityTrustUrl('data:image/jpeg;base64,' + imageSource);
  }

  getSafeUrl(url: string | undefined): SafeUrl | null {
    return this.resolveImage(url);
  }

  getRecipientName(): string {
    if (!this.reciverIde) return 'Chat';
    const user = this.listUsers.find(u => Number(u.id) === Number(this.reciverIde));
    return user ? `${user.prenom} ${user.nom}` : 'Chat';
  }

  getRecipientImage(): SafeUrl | null {
    if (!this.reciverIde) return null;
    const user = this.listUsers.find(u => Number(u.id) === Number(this.reciverIde));
    return this.resolveImage(user?.profileImage);
  }

  getUserProfileImage(userId: any): SafeUrl | null {
    if (!userId) return null;
    const user = this.listUsers.find(u => Number(u.id) === Number(userId));
    return this.resolveImage(user?.profileImage);
  }

  getSenderInitials(userId: any): string {
    if (!userId) return '?';
    const user = this.listUsers.find(u => Number(u.id) === Number(userId));
    return user?.prenom?.charAt(0)?.toUpperCase() || '?';
  }

  getUnreadCount(userId: number): number {
    return this.unreadMap.get(Number(userId)) || 0;
  }

  loadUser() {
    this.userService.getAll().subscribe((data: any) => {
      this.listUsers = data.map((u: any) => ({ ...u, id: Number(u.id) }));
    });
  }

  private loadContacts(): void {
    this.chatService.getMessages().subscribe((messages: any[]) => {
      this.updateLastMessagesMap(messages); // Ensure map is updated before sorting

      const uIds = Array.from(new Set(
        messages.flatMap((msg: any) => [
          Number(msg.from || msg.senderId || msg.sender?.id),
          Number(msg.to || msg.receiverId || msg.receiver?.id)
        ])
      )).filter((id: any) => id && id !== this.user?.id);

      this.userService.getAll().subscribe((allUsers: any) => {
        this.contacts = allUsers.filter((u: any) => uIds.includes(Number(u.id)));
        if (uIds.length > 0 && !this.selectedContact) {
          this.selectedContact = Number(uIds[0]);
        }
      });
    });
  }

  getMessagesBetweenUsers(recieverId: any) {
    const rId = Number(recieverId);
    this.reciverIde = rId;
    this.selectedContact = rId;
    this.unreadMap.set(rId, 0);
    this.chatService.getMessagesWithSenderAndReciever(this.currentUserId, rId).subscribe((data: any) => {
      this.disc = data;
    });
  }

  sendMessageBetweenUsers() {
    if (!this.text.trim()) return;
    if (this.reciverIde) {
      let body = {
        "senderId": this.currentUserId,
        "receiverId": Number(this.reciverIde),
        "content": this.text
      }
      this.chatService.sendMessagesWithSenderAndReciever(body).subscribe(data => {
        if (!this.disc) this.disc = [];
        this.disc = [...this.disc, data];
        this.chatService.sendMessage(this.text, Number(this.reciverIde));
        this.text = '';
      })
    } else {
      this.sendMessage();
    }
  }

  sendMessage(): void {
    if (this.text.trim().length > 0) {
      this.chatService.sendMessage(this.text, this.selectedContact);
      this.text = '';
    }
  }

  addEmoji(emoji: string) {
    this.text += emoji;
  }

  toggleChat() {
    this.isVisible = !this.isVisible;
    if (this.isVisible) this.openChatWindow();
  }

  openChatWindow() {
    if (!this.isVisible) {
      let unreadSenders = Array.from(this.unreadMap.keys()).filter(key => (this.unreadMap.get(key) || 0) > 0);
      if (unreadSenders.length === 1) {
        this.getMessagesBetweenUsers(unreadSenders[0]);
      }
    }
    this.isVisible = true;
    this.hasUnread = false;
    this.unreadCount = 0;
  }

  closeChat() { this.isVisible = false; }

  startAudioCall() {
    this.snackBar.open("Appel audio bientôt disponible", "OK", { duration: 2000 });
  }

  startVideoCall() {
    this.snackBar.open("Appel vidéo bientôt disponible", "OK", { duration: 2000 });
  }

  startVoiceMessage() {
    this.snackBar.open("Message vocal bientôt disponible", "OK", { duration: 2000 });
  }

  private playNotificationSound() {
    try { this.notificationAudio.play().catch(() => { }); } catch { }
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesArea) {
        this.messagesArea.nativeElement.scrollTop = this.messagesArea.nativeElement.scrollHeight;
      }
    } catch (err) { }
  }
  isMyMessage(message: any): boolean {
    const sId = Number(message.senderId || message.from || message.sender?.id);
    return sId === this.currentUserId;
  }

  getMessageSenderId(message: any): number {
    return Number(message.senderId || message.from || message.sender?.id || 0);
  }
}
