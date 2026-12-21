import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import * as jwt_decode from 'jwt-decode';
import { Router } from "@angular/router";

//Api url
const APIUrl = "/api/v1/auth/";
@Injectable({
  providedIn: 'root'
})
export class EntryService {

  constructor(private http: HttpClient, private route: Router) { }

  signIn(data: { email: string, password: string }): Observable<any> {
    return this.http.post(`${APIUrl}authenticate`, data)
  }

  signInWithSSO(data: { email: string, provider: string, token: string, pictureUrl?: string }): Observable<any> {
    return this.http.post(`${APIUrl}sso-authenticate`, data)
  }

  signUp(data: any): Observable<any> {
    return this.http.post(`${APIUrl}register`, data)
  }

  signOut(): void {
    window.sessionStorage.clear();
    console.log(window.sessionStorage)
    this.route.navigate(['/login'])
  }
  getUserId() {
    const token: any = window.sessionStorage.getItem('auth-token');
    const decodedToken: any = jwt_decode.jwtDecode(token)
    return decodedToken?.user_id
  }
  loginWithUserId(userId: number) {
    return this.http.post(`${APIUrl}authenticate/${userId}`, null)
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${APIUrl}forgot-password`, { email })
  }

  resetPassword(token: string, newPassword: string): Observable<any> {
    return this.http.post(`${APIUrl}reset-password`, { token, newPassword })
  }

}
