import { Component, inject, OnInit } from '@angular/core';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { catchError, finalize, forkJoin, of } from 'rxjs';
import { Task } from '../task';
import { Tasks as TasksService } from '../tasks';

@Component({
  selector: 'app-tasks',
  imports: [FormsModule],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {
  private readonly tasksService = inject(TasksService);
  protected tasks: Task[] = [];
  protected newTask: Omit<Task, 'id'> = { title: '', completed: false, archived: false };
  protected error = '';
  protected loading = true;
  protected adding = false;
  protected archiving = false;
  protected readonly updating = new Set<number>();

  ngOnInit(): void {
    this.loading = true;
    this.tasksService
      .index()
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (tasks) => {
          this.tasks = tasks;
        },
        error: () => {
          this.error = 'Nie udało się pobrać zadań.';
        },
      });
  }

  protected addTask(form: NgForm): void {
    const title = this.newTask.title.trim();
    if (!title || form.invalid || this.loading || this.adding || this.archiving) return;

    this.error = '';
    this.adding = true;
    this.tasksService
      .post({ ...this.newTask, title, deadline: this.newTask.deadline || undefined })
      .pipe(finalize(() => (this.adding = false)))
      .subscribe({
        next: (task) => {
          this.tasks = [...this.tasks, task];
          form.resetForm({ title: '', deadline: '' });
        },
        error: () => {
          this.error = 'Nie udało się dodać zadania.';
        },
      });
  }

  protected handleChange(task: Task, completed: boolean, status: NgModel): void {
    this.error = '';
    this.updating.add(task.id);
    this.tasksService
      .put({ ...task, completed })
      .pipe(finalize(() => this.updating.delete(task.id)))
      .subscribe({
        error: () => {
          status.control.setValue(!completed);
          this.error = 'Nie udało się zmienić statusu zadania.';
        },
      });
  }

  protected get archiveDisabled(): boolean {
    return (
      this.loading ||
      this.adding ||
      this.archiving ||
      this.updating.size > 0 ||
      !this.tasks.some((task) => task.completed)
    );
  }

  protected archiveCompleted(): void {
    if (this.archiveDisabled) return;

    this.error = '';
    this.archiving = true;
    const updates = this.tasks
      .filter((task) => task.completed)
      .map((task) =>
        this.tasksService.put({ ...task, archived: true }).pipe(catchError(() => of(null))),
      );

    forkJoin(updates)
      .pipe(finalize(() => (this.archiving = false)))
      .subscribe((results) => {
        const archivedIds = new Set(results.flatMap((task) => (task ? [task.id] : [])));
        this.tasks = this.tasks.filter((task) => !archivedIds.has(task.id));
        if (results.includes(null)) {
          this.error = 'Nie udało się zarchiwizować wszystkich zadań.';
        }
        this.ngOnInit();
      });
  }
}
