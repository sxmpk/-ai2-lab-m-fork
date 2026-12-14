import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Task } from './task';

@Injectable({
  providedIn: 'root',
})
export class Tasks {
  private readonly http = inject(HttpClient);
  private readonly url = 'http://localhost:54857/todos';

  index(archived = false): Observable<Task[]> {
    return this.http.get<Task[]>(this.url, { params: { archived } });
  }

  post(task: Omit<Task, 'id'>): Observable<Task> {
    return this.http.post<Task>(this.url, task);
  }

  put(task: Task): Observable<Task> {
    return this.http.put<Task>(`${this.url}/${task.id}`, task);
  }

  delete(task: Task): Observable<unknown> {
    return this.http.delete(`${this.url}/${task.id}`);
  }
}
