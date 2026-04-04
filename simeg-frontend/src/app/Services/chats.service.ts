import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';
import { TokenStorageService } from "./token.service";
import { HttpClient } from "@angular/common/http";
import { A } from "@angular/cdk/keycodes";
const APIUrlUser = "http://localhost:8082/api/chat/";

interface Message {
  from: number;
  to: number;
  text: string;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class ChatsService {
  private openChatSubject = new Subject<number>();
  openChat$ = this.openChatSubject.asObservable();

  constructor(private http: HttpClient,
    private firestore: AngularFirestore, private auth: AngularFireAuth, private tokenStorageService: TokenStorageService) { }

  getMessages(): Observable<Message[]> {
    return this.firestore.collection<Message>('messages', (ref: any) => ref.orderBy('timestamp')).valueChanges();
  }

  sendMessage(text: string, to: number): void {
    const currentUserId = this.tokenStorageService.getUser() as number;
    console.log(currentUserId)
    this.auth.user.subscribe((user: any) => {
      const message: Message = {
        from: Number(currentUserId),
        to: to,
        text: text,
        timestamp: Date.now()
      };
      this.firestore.collection('messages').add(message);
    });
  }
  getMessagesWithSenderAndReciever(senderId: any, recieverId: any) {
    return this.http.get(`${APIUrlUser}messages?senderId=${senderId}&receiverId=${recieverId}`)
  }
  sendMessagesWithSenderAndReciever(body: any) {
    return this.http.post(`${APIUrlUser}send-message`, body)
  }

  triggerOpenChat(userId: number) {
    this.openChatSubject.next(userId);
  }

  // Toast Notification Logic
  private chatToastSubject = new Subject<any>();
  chatToast$ = this.chatToastSubject.asObservable();

  showToast(data: { senderName: string, senderAvatar?: string, message: string, senderId: number, senderRole?: string }) {
    this.chatToastSubject.next(data);
  }
}
