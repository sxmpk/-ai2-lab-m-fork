import { ComponentFixture, TestBed } from '@angular/core/testing';

import { List } from './list';

describe('List', () => {
  let component: List;
  let fixture: ComponentFixture<List>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [List]
    })
    .compileComponents();

    fixture = TestBed.createComponent(List);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add duplicate entries and remove just the one selected', async () => {
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector('input')!;
    const form = element.querySelector('form')!;

    for (let i = 0; i < 2; i++) {
      input.value = 'Angular';
      input.dispatchEvent(new Event('input'));
      form.dispatchEvent(new Event('submit', { cancelable: true }));
      fixture.detectChanges();
      await fixture.whenStable();
    }

    expect(input.value).toBe('');
    expect(element.querySelectorAll('li').length).toBe(2);
    element.querySelector<HTMLButtonElement>('li button')!.click();
    fixture.detectChanges();
    expect(element.querySelectorAll('li').length).toBe(1);
    expect(element.querySelector('li')?.textContent).toContain('Angular');
  });
});
