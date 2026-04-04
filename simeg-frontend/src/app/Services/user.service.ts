import { Injectable } from '@angular/core';
import { DataService } from "./data.service";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { catchError, Observable, throwError } from "rxjs";
const APIUrlUser = "http://localhost:8082/api/utilisateur";

@Injectable({
  providedIn: 'root'
})
export class UserService extends DataService {

  constructor(http: HttpClient, private httpPrivate: HttpClient) {
    super(APIUrlUser, httpPrivate);
  }
  getFile(userId: number): Observable<any> {
    return this.httpPrivate.get(`${APIUrlUser}/downloadFile/${userId}`, { responseType: 'blob' }).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 500) {
          // Handle the specific error code
          console.log('File not found');
        } else {
          // Handle other error codes or general error
          console.error('An error occurred:', error.message);
        }
        return throwError('Something went wrong. Please try again later.');
      })
    );
  }
  uploadImage(id: number, uploadedImage: any) {
    return this.httpPrivate.post(`${APIUrlUser}/uploadFile/${id}`, uploadedImage);
  }

  getEmployeesBySupervisor(supervisorId: number): Observable<any[]> {
    return this.httpPrivate.get<any[]>(`${APIUrlUser}/supervisor/${supervisorId}`);
  }
}
