import { Component, ElementRef, Input, ViewChild, OnInit, AfterViewChecked } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { DatePipe, NgClass, NgForOf, NgIf, CommonModule } from "@angular/common";
import { ChatsService } from "../../Services/chats.service";
import { TokenStorageService } from "../../Services/token.service";
import { UserService } from "../../Services/user.service";
import { Utilisateur } from "../../Models/utilisateur";
import { MatGridList, MatGridTile } from "@angular/material/grid-list";
import { MatIcon } from "@angular/material/icon";
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    MatGridList,
    MatGridTile,
    MatIcon,
    MatMenuModule,
    MatButtonModule,
    MatSnackBarModule
  ],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit, AfterViewChecked {
  messages: any[] = [];
  disc: any
  listUsers: Utilisateur[] = [];
  contacts: any[] = [];
  text: string = '';
  isVisible: boolean = false;
  @ViewChild('messagesArea') private messagesArea!: ElementRef;
  user!: Utilisateur;
  selectedContact: number = 0;
  // Fix: Add currentUserId property
  currentUserId!: number;

  searchTerm: string = '';
  hasUnread: boolean = false;
  unreadCount: number = 0;
  unreadMap: Map<number, number> = new Map();
  showEmojiPicker = false;
  emojis = ['😀', '😂', '😍', '🔥', '👍', '👎', '🎉', '❤️', '😭', '😮', '😡', '✅'];

  // Simple beep sound
  private notificationAudio = new Audio("data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU...");
  private previousMessageCount: number = -1;

  get filteredUsers(): Utilisateur[] {
    if (!this.searchTerm) {
      return this.listUsers;
    }
    const lowerTerm = this.searchTerm.toLowerCase();
    return this.listUsers.filter(u =>
      (u.nom && u.nom.toLowerCase().includes(lowerTerm)) ||
      (u.prenom && u.prenom.toLowerCase().includes(lowerTerm))
    );
  }

  constructor(
    private chatService: ChatsService,
    private tokenService: TokenStorageService,
    private userService: UserService,
    private snackBar: MatSnackBar,
    private sanitizer: DomSanitizer
  ) {
    const userId = this.tokenService.getUser();
    if (userId) {
      this.userService.get(userId).subscribe((res: Utilisateur) => {
        this.user = res;
        // Ensure ID is a number for comparison
        if (this.user) this.user.id = Number(this.user.id);
        this.loadContacts();
        console.log("Logged in user:", this.user);
      });
    }
  }

  ngOnInit(): void {
    // Fix: Initialize currentUserId from localStorage
    this.currentUserId = Number(localStorage.getItem("user_id"));
    console.log("Notification Debug: Current User ID is", this.currentUserId);

    this.chatService.getMessages().subscribe(messages => {
      // Filter for general messages or all messages involving this user
      this.messages = messages.filter((message: any) => Number(message.from) === this.currentUserId || Number(message.to) === this.currentUserId);

      // Initial Load
      if (this.previousMessageCount === -1) {
        this.previousMessageCount = this.messages.length;
        return;
      }

      // If we have MORE messages than before, a new one arrived
      if (this.messages.length > this.previousMessageCount) {
        const lastMsg = this.messages[this.messages.length - 1];
        console.log("Notification Debug: New Message Detected:", lastMsg);

        // If message is TO me
        if (Number(lastMsg.to) === this.currentUserId) {
          console.log("Notification Debug: Received message! Playing Sound.");
          this.playNotificationSound();

          if (!this.isVisible) {
            console.log("Notification Debug: Chat closed. Incrementing Badge.");
            this.hasUnread = true;
            this.unreadCount++;

            const senderId = Number(lastMsg.from);
            // Increment per-user counter
            this.unreadMap.set(senderId, (this.unreadMap.get(senderId) || 0) + 1);

            // Smart Notification: Toast with sender name
            const sender = this.listUsers.find(u => u.id === senderId);
            const senderName = sender ? `${sender.prenom} ${sender.nom}` : 'Unknown';

            let snackBarRef = this.snackBar.open(`New message from ${senderName}`, 'Open', {
              duration: 4000,
              horizontalPosition: 'end',
              verticalPosition: 'bottom',
              panelClass: ['chat-notification']
            });

            // Handle SnackBar Action (Clicking "Open")
            snackBarRef.onAction().subscribe(() => {
              this.visiblity(); // Open the window
              this.selectedContact = senderId;
              this.getMessagesBetweenUsers(senderId); // Switch to thread
            });
          }
        }
      }
      this.previousMessageCount = this.messages.length;
      this.scrollToBottom();
    });
    this.loadUser();

    // Subscribe to external chat triggers (e.g., from Profile Dialog)
    this.chatService.openChat$.subscribe(userId => {
      this.visiblity();
      this.selectedContact = userId;
      // Also set reciverIde because getMessagesBetweenUsers uses it or similar logic
      this.getMessagesBetweenUsers(userId);
    });
  }

  getUnreadCount(userId: number): number {
    return this.unreadMap.get(userId) || 0;
  }

  playNotificationSound() {
    try {
      this.notificationAudio.play().catch(e => console.error("Audio block:", e));
    } catch (e) {
      console.error("Audio error", e);
    }
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }
  loadUser() {
    this.userService.getAll().subscribe(
      (data: Utilisateur[]) => {
        this.listUsers = data;
      },
      (error) => {
        console.log(error + "User not found");
      }
    );
  }

  getRecipientName(): string {
    const user = this.listUsers.find(u => u.id === this.reciverIde);
    return user ? `${user.prenom} ${user.nom}` : 'Chat';
  }

  getRecipientImage(): SafeUrl | string | null {
    const user = this.listUsers.find(u => u.id === this.reciverIde);
    if (user && user.profileImage) {
      // If it already has data:image prefix, trust it directly
      if (user.profileImage.startsWith('data:image') || user.profileImage.startsWith('http')) {
        return this.sanitizer.bypassSecurityTrustUrl(user.profileImage);
      }
      // Otherwise assume it's a base64 string that needs prefix (common issue)
      return this.sanitizer.bypassSecurityTrustUrl('data:image/jpeg;base64,' + user.profileImage);
    }
    return null;
  }

  getSafeUrl(url: string | undefined): SafeUrl | null {
    if (!url) return null;
    if (url.startsWith('data:image') || url.startsWith('http')) {
      return this.sanitizer.bypassSecurityTrustUrl(url);
    }
    return this.sanitizer.bypassSecurityTrustUrl('data:image/jpeg;base64,' + url);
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

  startVoiceMessage() {
    // Placeholder for voice message logic
    console.log("Start recording...");
    alert("Voice recording feature coming soon!");
  }

  isMyMessage(message: any): boolean {
    const senderId = Number(message.senderId || message.from || message.sender?.id);
    return senderId === this.currentUserId;
  }

  getUserProfileImage(userId: any): SafeUrl | null {
    const uid = Number(userId);
    const user = this.listUsers.find(u => u.id === uid);
    if (user && user.profileImage) {
      return this.sanitizer.bypassSecurityTrustUrl(user.profileImage);
    }
    return null;
  }

  getSenderInitials(userId: any): string {
    const uid = Number(userId);
    const user = this.listUsers.find(u => u.id === uid);
    return user?.prenom?.charAt(0)?.toUpperCase() || '?';
  }

  startVideoCall() {
    // Placeholder for video call logic
    console.log("Start video call...");
    alert("Video call feature coming soon!");
  }

  startAudioCall() {
    // Placeholder for audio call logic
    console.log("Start audio call...");
    alert("Audio call feature coming soon!");
  }


  visiblity() {
    // Check unreaders before resetting states
    if (!this.isVisible) {
      // We are opening the chat. Check if we have exactly ONE sender with unread messages.
      let unreadSenders = Array.from(this.unreadMap.keys()).filter(key => (this.unreadMap.get(key) || 0) > 0);

      if (unreadSenders.length === 1) {
        const senderId = unreadSenders[0];
        console.log("Smart Open: Switching to sender", senderId);
        this.selectedContact = senderId;
        this.getMessagesBetweenUsers(senderId);
      }
      // If > 1, stay on general list so user can choose.
    }

    this.isVisible = true;
    this.hasUnread = false;
    this.unreadCount = 0;

  }
  private loadContacts(): void {
    this.chatService.getMessages().subscribe(messages => {
      // Extract unique user IDs from the messages
      const userIds = Array.from(new Set(
        messages.flatMap(message => [Number(message.from), Number(message.to)])
      )).filter(id => id !== this.user?.id);
      console.log(userIds)
      // Fetch user details for these IDs
      this.userService.getAll().subscribe(allUsers => {
        this.contacts = allUsers.filter((user: any) => userIds.includes(user.id));
        if (userIds.length > 0 && !this.selectedContact) {
          this.selectedContact = userIds[0];
        }
        console.log(this.selectedContact)
      });
    });
  }


  private scrollToBottom(): void {
    try {
      this.messagesArea.nativeElement.scrollTop = this.messagesArea.nativeElement.scrollHeight;
    } catch (err) { }
  }

  closeChat(): void {
    this.isVisible = false;
  }
  toggleChat(): void {
    this.isVisible = !this.isVisible;
  }
  reciverIde: any
  getMessagesBetweenUsers(recieverId: any) {
    this.reciverIde = recieverId;

    // Clear badge for this user
    this.unreadMap.set(Number(recieverId), 0);

    // Cast to number just in case
    const senderId = Number(localStorage.getItem("user_id"));
    this.chatService.getMessagesWithSenderAndReciever(senderId, recieverId).subscribe(data => {
      this.disc = data;
      console.log("Messages loaded for thread:", this.disc);
      console.log("My User ID:", this.user?.id);
      if (this.disc && this.disc.length > 0) {
        console.log("Sample Message:", this.disc[0]);
      }
    })
    console.log(recieverId);

  }
  removeRec() {
    this.reciverIde = null;
  }
  sendMessageBetweenUsers() {
    if (this.reciverIde) {
      let body = {
        "senderId": localStorage.getItem("user_id"),
        "receiverId": this.reciverIde,
        "content": this.text
      }
      this.chatService.sendMessagesWithSenderAndReciever(body).subscribe(data => {
        this.disc = [...this.disc, data];

        // MIRROR TO FIRESTORE for Real-time Notifications
        // This ensures the receiver gets a "Beep" via the getMessages() subscription
        this.chatService.sendMessage(this.text, this.reciverIde);

        this.text = '';
        console.log("Message sent (Dual Mode):", data);
      })
    } else {
      this.sendMessage();
    }
  }

}
