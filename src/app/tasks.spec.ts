import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Tasks } from './tasks';

describe('Tasks', () => {
  const url = 'http://localhost:54857/todos';
  let service: Tasks;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Tasks);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should request active tasks by default and archived tasks on demand', () => {
    service.index().subscribe();
    http.expectOne({ method: 'GET', url: `${url}?archived=false` }).flush([]);

    service.index(true).subscribe();
    http.expectOne({ method: 'GET', url: `${url}?archived=true` }).flush([]);
  });

  it('should send task changes to the collection or a specific ID', () => {
    const draft = { title: 'First Task', completed: false, archived: false };
    const task = { ...draft, id: 3, completed: true };

    service.post(draft).subscribe();
    const post = http.expectOne({ method: 'POST', url });
    expect(post.request.body).toEqual(draft);
    post.flush({ ...draft, id: 3 });

    service.put(task).subscribe();
    const put = http.expectOne({ method: 'PUT', url: `${url}/3` });
    expect(put.request.body).toEqual(task);
    put.flush(task);

    service.delete(task).subscribe();
    http.expectOne({ method: 'DELETE', url: `${url}/3` }).flush({});
  });
});
