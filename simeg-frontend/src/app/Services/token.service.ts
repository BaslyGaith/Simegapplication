import { Injectable } from '@angular/core';
import { jwtDecode } from "jwt-decode";

const TOKEN_KEY = 'auth-token';
const ROLE_KEY = 'auth-role';
const ID_KEY = 'auth-id';

@Injectable({
  providedIn: 'root'
})
export class TokenStorageService {
  constructor() { }

  public saveToken(token : string): void {
    window.sessionStorage.removeItem(TOKEN_KEY);
    window.sessionStorage.setItem(TOKEN_KEY, token);
  }
  public getUser():number | null{
    const jwtToken = this.getToken();
    const decodedToken: any = this.getToken() != null ? jwtDecode(jwtToken as string) : null;
    const userId = decodedToken != null ? decodedToken?.user_id : null;
    console.log("Token User ID:", userId);
    return userId;
  }
  public getToken(): string | null {
    return window.sessionStorage.getItem(TOKEN_KEY) !== null ? window.sessionStorage.getItem(TOKEN_KEY) : null;
  }

  public getRole(){
    const jwtToken = this.getToken();
    const decodedToken: any = this.getToken() != null ? jwtDecode(jwtToken as string) : null;
    const role = decodedToken != null ? decodedToken?.role : null;
    return role;
  }
  public getId(){
    const jwtToken = this.getToken();
    const decodedToken: any = this.getToken() != null ? jwtDecode(jwtToken as string) : null;
    const id = decodedToken != null ? decodedToken?.user_id : null;
    return id;
  }
}
