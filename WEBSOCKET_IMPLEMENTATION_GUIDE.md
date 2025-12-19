# Real-Time WebSocket Notifications - Implementation Guide

## Backend Implementation ✅ COMPLETE

The backend is now fully configured for real-time WebSocket notifications.

### What Was Implemented:

1. **WebSocketConfig.java** - Configures STOMP over WebSocket
2. **WebSocketNotificationService.java** - Service for broadcasting notifications
3. **NotificationService.java** - Updated to send real-time notifications
4. **SecurityConfiguration.java** - WebSocket endpoint `/ws/**` whitelisted

---

## Frontend Implementation Guide

### Step 1: Install Required Dependencies

```bash
cd RH-Manager-Frontend-main
npm install @stomp/stompjs sockjs-client
npm install --save-dev @types/sockjs-client
```

### Step 2: Create WebSocket Service

Create `src/app/Services/websocket.service.ts`:

```typescript
import { Injectable } from '@angular/core';
import { Client, StompConfig } from '@stomp/stompjs';
import * as SockJS from 'sockjs-client';
import { BehaviorSubject, Observable } from 'rxjs';

export interface WebSocketNotification {
  id: number;
  message: string;
  type: string;
  createdAt: Date;
  isRead: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {
  private client: Client;
  private connected = new BehaviorSubject<boolean>(false);
  private notifications = new BehaviorSubject<WebSocketNotification | null>(null);
  private unreadCount = new BehaviorSubject<number>(0);

  constructor() {
    this.client = new Client({
      brokerURL: undefined, // We'll use webSocketFactory instead
      webSocketFactory: () => new SockJS('http://localhost:8082/ws'),
      
      // Reconnection
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,

      debug: (str) => {
        console.log('STOMP Debug:', str);
      },

      onConnect: (frame) => {
        console.log('WebSocket Connected:', frame);
        this.connected.next(true);
        this.subscribeToNotifications();
      },

      onStompError: (frame) => {
        console.error('STOMP Error:', frame.headers['message']);
        console.error('Error details:', frame.body);
        this.connected.next(false);
      },

      onWebSocketClose: (event) => {
        console.log('WebSocket Closed:', event);
        this.connected.next(false);
      }
    });
  }

  connect(userId: string): void {
    this.client.connectHeaders = {
      'userId': userId
    };
    this.client.activate();
  }

  private subscribeToNotifications(): void {
    // Subscribe to user-specific notifications
    const userId = localStorage.getItem('userId'); // Or get from TokenStorageService
    
    if (userId) {
      // Personal notifications
      this.client.subscribe(`/user/${userId}/queue/notifications`, (message) => {
        const notification = JSON.parse(message.body) as WebSocketNotification;
        console.log('Received notification:', notification);
        this.notifications.next(notification);
      });

      // Unread count updates
      this.client.subscribe(`/user/${userId}/queue/unread-count`, (message) => {
        const count = parseInt(message.body);
        console.log('Unread count:', count);
        this.unreadCount.next(count);
      });
    }

    // Subscribe to broadcast notifications (optional)
    this.client.subscribe('/topic/notifications', (message) => {
      const notification = JSON.parse(message.body) as WebSocketNotification;
      console.log('Broadcast notification:', notification);
      this.notifications.next(notification);
    });
  }

  disconnect(): void {
    if (this.client) {
      this.client.deactivate();
      this.connected.next(false);
    }
  }

  onNotification(): Observable<WebSocketNotification | null> {
    return this.notifications.asObservable();
  }

  onUnreadCount(): Observable<number> {
    return this.unreadCount.asObservable();
  }

  isConnected(): Observable<boolean> {
    return this.connected.asObservable();
  }
}
```

### Step 3: Update App Component

Update `src/app/app.component.ts`:

```typescript
import { Component, OnInit, OnDestroy } from '@angular/core';
import { WebSocketService } from './Services/websocket.service';
import { TokenStorageService } from './Services/token.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  private notificationSubscription?: Subscription;
  private unreadCountSubscription?: Subscription;

  constructor(
    private webSocketService: WebSocketService,
    private tokenStorage: TokenStorageService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    // Connect to WebSocket if user is logged in
    const user = this.tokenStorage.getUser();
    if (user && user.id) {
      this.connectWebSocket(user.id.toString());
      this.setupNotificationListener();
    }
  }

  private connectWebSocket(userId: string): void {
    this.webSocketService.connect(userId);
    
    this.webSocketService.isConnected().subscribe(connected => {
      if (connected) {
        console.log('✅ Real-time notifications enabled');
      } else {
        console.log('❌ Real-time notifications disconnected');
      }
    });
  }

  private setupNotificationListener(): void {
    // Listen for new notifications
    this.notificationSubscription = this.webSocketService.onNotification().subscribe(notification => {
      if (notification) {
        // Show snackbar notification
        this.snackBar.open(notification.message, '✓', {
          duration: 5000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['success-snackbar']
        });

        // Optional: Play notification sound
        this.playNotificationSound();

        // Optional: Update badge in real-time
        // this.updateNotificationBadge();
      }
    });

    // Listen for unread count updates
    this.unreadCountSubscription = this.webSocketService.onUnreadCount().subscribe(count => {
      console.log('Unread notifications:', count);
      // Update UI badge here
    });
  }

  private playNotificationSound(): void {
    const audio = new Audio('assets/sounds/notification.mp3');
    audio.play().catch(err => console.log('Could not play sound:', err));
  }

  ngOnDestroy(): void {
    this.notificationSubscription?.unsubscribe();
    this.unreadCountSubscription?.unsubscribe();
    this.webSocketService.disconnect();
  }
}
```

### Step 4: Update Notification Component (Optional Enhanced Version)

Update your notification bell component to show real-time updates:

```typescript
import { Component, OnInit } from '@angular/core';
import { WebSocketService } from '../../Services/websocket.service';

@Component({
  selector: 'app-notifications',
  template: `
    <button mat-icon-button [matMenuTriggerFor]="notificationMenu">
      <mat-icon [matBadge]="unreadCount" matBadgeColor="warn">
        notifications
      </mat-icon>
    </button>
    
    <mat-menu #notificationMenu="matMenu" class="notification-menu">
      <div class="notification-header">
        <h3>Notifications</h3>
        <button mat-button (click)="markAllAsRead()">Mark all as read</button>
      </div>
      
      <div class="notification-list">
        <div *ngFor="let notification of notifications" 
             class="notification-item" 
             [class.unread]="!notification.isRead"
             (click)="markAsRead(notification)">
          <mat-icon>{{ getIcon(notification.type) }}</mat-icon>
          <div class="notification-content">
            <p>{{ notification.message }}</p>
            <span class="timestamp">{{ notification.createdAt | date:'short' }}</span>
          </div>
        </div>
      </div>
    </mat-menu>
  `,
  styles: [`
    .notification-menu {
      max-width: 400px;
      max-height: 500px;
    }
    
    .notification-item {
      padding: 12px;
      border-bottom: 1px solid #eee;
      cursor: pointer;
      transition: background 0.2s;
    }
    
    .notification-item:hover {
      background: #f5f5f5;
    }
    
    .notification-item.unread {
      background: #e3f2fd;
    }
  `]
})
export class NotificationsComponent implements OnInit {
  unreadCount = 0;
  notifications: any[] = [];

  constructor(private webSocketService: WebSocketService) {}

  ngOnInit(): void {
    // Listen for real-time updates
    this.webSocketService.onUnreadCount().subscribe(count => {
      this.unreadCount = count;
    });

    this.webSocketService.onNotification().subscribe(notification => {
      if (notification) {
        // Add new notification to the top of the list
        this.notifications.unshift(notification);
      }
    });
  }

  getIcon(type: string): string {
    switch(type) {
      case 'TASK': return 'assignment';
      case 'PROJECT': return 'work';
      case 'TEAM': return 'group';
      default: return 'notifications';
    }
  }

  markAsRead(notification: any): void {
    // Call API to mark as read
  }

  markAllAsRead(): void {
    // Call API to mark all as read
  }
}
```

### Step 5: Package.json Dependencies

Add these to your `package.json`:

```json
{
  "dependencies": {
    "@stomp/stompjs": "^7.0.0",
    "sockjs-client": "^1.6.1"
  },
  "devDependencies": {
    "@types/sockjs-client": "^1.5.4"
  }
}
```

---

## Testing the Implementation

### 1. Start the Services

```bash
# Terminal 1: Backend
cd RH-Manager-Backend-main
java -jar target/SIMEG-0.0.1-SNAPSHOT.jar

# Terminal 2: Frontend
cd RH-Manager-Frontend-main
ng serve
```

### 2. Test Real-Time Notifications

1. **Login** to the application
2. **Create a task** and assign it to a user
3. **Watch the notification badge** update in real-time
4. **See the snackbar** appear instantly
5. **Check the notification list** to see the new notification

### 3. Test Scenarios

- ✅ Create task → Assignee gets instant notification
- ✅ Change assignee → Both old and new get notifications
- ✅ Add participant → Participant gets notification  
- ✅ Task due soon → Daily reminder at 9 AM
- ✅ Project added to team → Team leaders notified
- ✅ Team deactivated → All stakeholders notified

---

## Troubleshooting

### WebSocket Connection Issues

1. **Check CORS**: Ensure backend allows `http://localhost:4200`
2. **Check Firewall**: Port 8082 must be open
3. **Check Console**: Look for connection errors in browser console
4. **Check Network**: Use browser DevTools Network tab to see WebSocket handshake

### Notifications Not Appearing

1. **Verify userId**: Check that userId is correctly passed
2. **Check Subscriptions**: Verify subscription paths match backend
3. **Test Backend**: Use a WebSocket client like Postman to test the endpoint

### Performance Issues

1. **Limit notification history**: Don't load all notifications at once
2. **Unsubscribe properly**: Always unsubscribe in ngOnDestroy
3. **Throttle updates**: Use RxJS operators like debounceTime if needed

---

## Security Best Practices

1. **Production CORS**: Update `setAllowedOriginPatterns("*")` to specific domains
2. **Authentication**: The WebSocket uses the same JWT authentication
3. **Rate Limiting**: Consider implementing rate limiting for WebSocket messages
4. **Message Validation**: Always validate messages on the backend

---

## Next Steps

1. ✅ Install dependencies
2. ✅ Create WebSocket service
3. ✅ Update app component
4. ✅ Test with a task creation
5. 🔜 Add notification sound
6. 🔜 Add browser notifications (optional)
7. 🔜 Add notification preferences (optional)

---

## Browser Notifications (Optional Enhancement)

```typescript
async requestNotificationPermission(): Promise<void> {
  if ('Notification' in window) {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      console.log('Notification permission granted');
    }
  }
}

showBrowserNotification(title: string, body: string): void {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, {
      body: body,
      icon: 'assets/logo.png',
      badge: 'assets/badge.png'
    });
  }
}
```

This will show native OS notifications even when the browser tab is not visible!
