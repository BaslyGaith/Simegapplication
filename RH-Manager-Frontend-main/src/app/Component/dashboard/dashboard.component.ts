import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { EntryService } from '../../Services/entry.service';
import { TokenStorageService } from '../../Services/token.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatIcon } from '@angular/material/icon';
import { Utilisateur } from '../../Models/utilisateur';
import { UserService } from "../../Services/user.service";
import { ChatComponent } from "../chat/chat.component";
import { NotificationService, Notification } from '../../Services/notification.service';
import { ChatToastComponent } from "../chat/chat-toast/chat-toast.component";
import { ChatsService } from "../../Services/chats.service";
import { AiChatComponent } from "../ai-chat/ai-chat.component";

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule, RouterLinkActive, MatIcon, ChatComponent, ChatToastComponent, AiChatComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  isChatVisible: boolean = true;


  LogoImgPath = 'assets/logo-slash.svg';
  isLoggedIn: boolean = false;

  // Dark Mode or Light Mode
  darkMode: boolean = false;

  // User data object
  userData: Utilisateur = {
    email: "", id: 0, idUtilisateur: 0, login: "", nom: "", password: "", prenom: "", status: false, type: "", poste: ""

  };

  // Status variable
  status = false;

  // Image profile variable
  imageProfile: SafeUrl | null = null;

  // Notification variables
  notifications: Notification[] = [];
  unreadCount: number = 0;
  showNotifications: boolean = false;


  constructor(
    private tokenStorageService: TokenStorageService,
    private EService: EntryService,
    private sanitizer: DomSanitizer,
    private MatSnackBar: MatSnackBar,
    private userService: UserService,
    private notificationService: NotificationService,
    private chatsService: ChatsService
  ) { }

  ngOnInit(): void {
    this.isLoggedIn = !!this.tokenStorageService.getToken();

    // Check local storage for dark mode preference
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme === 'dark') {
      this.darkMode = true;
      document.body.classList.add('dark');
      document.documentElement.classList.add('dark');
    } else {
      this.darkMode = false;
      document.body.classList.remove('dark');
      document.documentElement.classList.remove('dark');
    }

    // Set initial logo
    this.updateLogo();

    // Method to initialize component
    this.refreshProfile();

    // Subscribe to refresh trigger
    this.notificationService.refreshNeeded$.subscribe(() => {
      if (this.isLoggedIn) {
        this.loadNotifications();
      }
    });

    // Poll every 30 seconds as backup, but only if logged in
    setInterval(() => {
      if (this.isLoggedIn) {
        this.loadNotifications();
      }
    }, 30000);


  }

  // Helper method to get initials
  getInitials(prenom: string | undefined, nom: string | undefined): string {
    const p = prenom ? prenom.charAt(0).toUpperCase() : '';
    const n = nom ? nom.charAt(0).toUpperCase() : '';
    return `${p}${n}`;
  }

  // Method to refresh profile
  refreshProfile() {
    const userAuth = this.tokenStorageService.getUser();
    this.getImage(userAuth as number);
    this.userService.get(userAuth).subscribe((res: Utilisateur) => {
      this.userData = res;
    }, (error) => {
      this.MatSnackBar.open(error.error.message, '❌', {
        duration: 3000
      })
    });
  }

  // Method to logout
  signOut() {
    this.EService.signOut();
  }

  // Method to toggle status
  addToggle() {
    this.status = !this.status;
    this.updateLogo();
  }

  // Method to get user image
  getImage(userId: number) {
    // First, try to get the user data to check if profileImage is a URL
    this.userService.get(userId).subscribe({
      next: (userData: Utilisateur) => {
        // If profileImage exists and is a URL, use it directly
        if (userData.profileImage && (userData.profileImage.startsWith('http://') || userData.profileImage.startsWith('https://'))) {
          this.imageProfile = this.sanitizer.bypassSecurityTrustUrl(userData.profileImage);
        } else {
          // If no profile image URL is set from backend, do NOT force a download that will 404.
          this.imageProfile = null;
        }
      },
      error: () => {
        this.imageProfile = null;
      }
    });
  }

  // Helper method to download uploaded image file
  downloadImageFile(userId: number) {
    this.userService.getFile(userId).subscribe(
      (res: any) => {
        if (res && res.size > 0) {
          let objectURL = URL.createObjectURL(res);
          this.imageProfile = this.sanitizer.bypassSecurityTrustUrl(objectURL);
        } else {
          this.imageProfile = null;
        }
      },
      () => {
        this.imageProfile = null;
      }
    );
  }

  // Method to change mode (Dark Mode or Light Mode)
  modeChanges() {
    this.darkMode = !this.darkMode;
    if (this.darkMode) {
      document.body.classList.add('dark');
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
    this.updateLogo();
  }

  updateLogo() {
    this.LogoImgPath = 'assets/logo-slash.svg';
  }

  // Notification Methods
  loadNotifications() {
    this.notificationService.getMyNotifications().subscribe({
      next: (notifs) => {
        this.notifications = notifs;
        this.unreadCount = notifs.filter(n => !n.read).length;
      },
      error: (err) => {
        console.error('Error loading notifications', err);
        if (err.status === 401 || err.status === 403) {
          this.isLoggedIn = false;
        }
      }
    });
  }

  toggleNotifications() {
    this.showNotifications = !this.showNotifications;
  }

  markAsRead(id: number, event: Event) {
    event.stopPropagation();
    this.notificationService.markAsRead(id).subscribe(() => {
      this.loadNotifications();
    });
  }

  markAllRead() {
    this.notificationService.markAllAsRead().subscribe(() => {
      this.loadNotifications();
    });
  }

  getNotificationIcon(type: string): string {
    switch (type) {
      case 'TASK': return 'task_alt';
      case 'TEAM': return 'group_add';
      case 'PROJECT': return 'work';
      case 'PROFILE': return 'person_outline';
      case 'ORG_CHART': return 'account_tree';
      case 'LEAVE': return 'event_busy';
      case 'FINANCIAL': return 'monetization_on';
      case 'RH': return 'admin_panel_settings';
      default: return 'notifications';
    }
  }
}
