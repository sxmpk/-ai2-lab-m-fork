import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the title and navigation in the toolbar', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('mat-toolbar h1')?.textContent).toBe('Backend-Based Task Manager');
    const links = [...compiled.querySelectorAll('mat-toolbar nav a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/tasks', '/archive']);
  });

  it('should redirect to the active task list and show its deadline', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    await router.navigateByUrl('/');
    fixture.detectChanges();
    expect(router.url).toBe('/tasks');

    http.expectOne('http://localhost:54857/todos?archived=false').flush([
      { id: 1, title: 'Hello World', deadline: '1900-01-01', completed: false, archived: false },
    ]);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('mat-card-title')?.textContent).toBe('Hello World');
    expect(element.querySelector('time')?.textContent).toBe('1900-01-01');
    expect(element.querySelector<HTMLButtonElement>('.archive-completed')?.disabled).toBeTrue();
    http.verify();
  });

  it('should add a task from the form and clear the draft after saving', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);
    const url = 'http://localhost:54857/todos';
    fixture.detectChanges();

    await router.navigateByUrl('/tasks');
    fixture.detectChanges();
    http.expectOne(`${url}?archived=false`).flush([]);
    fixture.detectChanges();
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('mat-form-field mat-hint').length).toBe(2);
    const title = element.querySelector<HTMLInputElement>('input[name="title"]')!;
    const deadline = element.querySelector<HTMLInputElement>('input[name="deadline"]')!;
    const submit = element.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(submit.disabled).toBeTrue();

    title.value = '   ';
    title.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submit.disabled).toBeTrue();

    title.value = '  Przygotować raport  ';
    deadline.value = '1/15/2030';
    title.dispatchEvent(new Event('input'));
    deadline.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submit.disabled).toBeFalse();

    element.querySelector<HTMLButtonElement>('mat-datepicker-toggle button')!.click();
    fixture.detectChanges();
    document.querySelector<HTMLButtonElement>('mat-calendar [aria-label="January 16, 2030"]')!.click();
    fixture.detectChanges();
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));

    const request = http.expectOne({ method: 'POST', url });
    expect(request.request.body).toEqual({
      title: 'Przygotować raport',
      deadline: '2030-01-16',
      completed: false,
      archived: false,
    });
    request.flush({ ...request.request.body, id: 4 });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(element.querySelector('li')?.textContent).toContain('Przygotować raport');
    expect(title.value).toBe('');
    expect(deadline.value).toBe('');
    http.verify();
  });

  it('should save checkbox changes and restore the old state when a PUT fails', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);
    const url = 'http://localhost:54857/todos';
    const task = { id: 1, title: 'Hello World', completed: false, archived: false };
    fixture.detectChanges();

    await router.navigateByUrl('/tasks');
    fixture.detectChanges();
    http.expectOne(`${url}?archived=false`).flush([task]);
    fixture.detectChanges();
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const checkbox = element.querySelector<HTMLInputElement>('mat-checkbox input')!;
    expect(checkbox.getAttribute('aria-label')).toBe('Oznacz jako wykonane: Hello World');
    const completed = { ...task, completed: true };

    checkbox.click();
    const failed = http.expectOne({ method: 'PUT', url: `${url}/1` });
    expect(failed.request.body).toEqual(completed);
    failed.flush({}, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();
    expect(checkbox.checked).toBeFalse();
    expect(element.querySelector('[role="alert"]')).not.toBeNull();

    checkbox.click();
    http.expectOne({ method: 'PUT', url: `${url}/1` }).flush(completed);
    fixture.detectChanges();
    expect(checkbox.checked).toBeTrue();
    expect(element.querySelector('li.completed')).not.toBeNull();
    http.verify();
  });

  it('should archive all completed tasks and reload after every PUT has settled', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);
    const url = 'http://localhost:54857/todos';
    const first = { id: 1, title: 'Pierwsze', completed: true, archived: false };
    const second = { id: 2, title: 'Drugie', completed: true, archived: false };
    const active = { id: 3, title: 'Trzecie', completed: false, archived: false };
    fixture.detectChanges();

    await router.navigateByUrl('/tasks');
    fixture.detectChanges();
    http.expectOne(`${url}?archived=false`).flush([first, second, active]);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('.archive-completed')!.click();
    const firstPut = http.expectOne({ method: 'PUT', url: `${url}/1` });
    const secondPut = http.expectOne({ method: 'PUT', url: `${url}/2` });
    http.expectNone(`${url}/3`);
    expect(firstPut.request.body).toEqual({ ...first, archived: true });
    expect(secondPut.request.body).toEqual({ ...second, archived: true });

    firstPut.flush({ ...first, archived: true });
    http.expectNone(`${url}?archived=false`);
    secondPut.flush({}, { status: 500, statusText: 'Server Error' });
    http.expectOne(`${url}?archived=false`).flush([second, active]);
    fixture.detectChanges();

    expect([...element.querySelectorAll('mat-card-title')].map((item) => item.textContent)).toEqual([
      'Drugie',
      'Trzecie',
    ]);
    expect(element.querySelector('[role="alert"]')).not.toBeNull();
    http.verify();
  });

  it('should load only archived tasks and remove the selected row after DELETE', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const http = TestBed.inject(HttpTestingController);
    const url = 'http://localhost:54857/todos';
    const first = { id: 1, title: 'Pierwsze', completed: true, archived: true };
    const second = { id: 2, title: 'Drugie', completed: true, archived: true };
    fixture.detectChanges();

    await router.navigateByUrl('/archive');
    fixture.detectChanges();
    http.expectOne(`${url}?archived=true`).flush([first, second]);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('main li button')!.click();
    http.expectOne({ method: 'DELETE', url: `${url}/1` }).flush({});
    fixture.detectChanges();

    expect([...element.querySelectorAll('mat-card-title')].map((item) => item.textContent)).toEqual([
      'Drugie',
    ]);
    http.verify();
  });
});
