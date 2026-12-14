import { Component, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { finalize } from 'rxjs';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';

@Component({
  selector: 'app-archive',
  imports: [MatButtonModule, MatCardModule],
  templateUrl: './archive.html',
  styleUrl: './archive.css',
})
export class Archive implements OnInit {
  private readonly tasksService = inject(TasksService);
  protected tasks: Task[] = [];
  protected error = '';
  protected loading = true;
  protected readonly deleting = new Set<number>();

  ngOnInit(): void {
    this.tasksService
      .index(true)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (tasks) => {
          this.tasks = tasks;
        },
        error: () => {
          this.error = 'Nie udało się pobrać archiwum.';
        },
      });
  }

  protected delete(task: Task): void {
    this.error = '';
    this.deleting.add(task.id);
    this.tasksService
      .delete(task)
      .pipe(finalize(() => this.deleting.delete(task.id)))
      .subscribe({
        next: () => {
          this.tasks = this.tasks.filter((item) => item.id !== task.id);
        },
        error: () => {
          this.error = 'Nie udało się usunąć zadania.';
        },
      });
  }
}
