import { Injectable } from '@angular/core';
import { Observable } from "rxjs";
import { HttpClient } from "@angular/common/http";
import { DataService } from "./data.service";
const APIUrlTasks = "http://localhost:8082/api/Tasks";


@Injectable({
  providedIn: 'root'
})
export class TaskService extends DataService {

  constructor(http: HttpClient, private https: HttpClient) {
    super(APIUrlTasks, http);
  }
  getTasksByUserId(user: number): Observable<any> {
    return this.https.get(APIUrlTasks + "/user/" + user);
  }
  getTasksByProjectIdAndUserId(userId: number, projectId: string): Observable<any> {
    return this.https.get(APIUrlTasks + "/user/" + projectId + "/" + userId);
  }

  getTasksByProject(projectId: any): Observable<any> {
    return this.https.get(APIUrlTasks + "/project/" + projectId);
  }

  CreateTask(idProject: any, task: any) {
    return this.https.post(APIUrlTasks + "/" + idProject, task);
  }

  addComment(taskId: number, text: string, userId: number): Observable<any> {
    return this.https.post(APIUrlTasks + "/" + taskId + "/comments", { text, userId: userId.toString() });
  }

  updateComment(taskId: number, commentId: number, text: string): Observable<any> {
    return this.https.put(APIUrlTasks + "/" + taskId + "/comments/" + commentId, { text });
  }

  deleteComment(taskId: number, commentId: number): Observable<any> {
    return this.https.delete(APIUrlTasks + "/" + taskId + "/comments/" + commentId);
  }

  getTasksByParticipantId(userId: number): Observable<any> {
    return this.https.get(APIUrlTasks + "/participant/" + userId);
  }

}
