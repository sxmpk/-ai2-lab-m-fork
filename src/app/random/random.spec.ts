import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Random as RandomService } from '../random';
import { Random } from './random';

describe('Random', () => {
  let component: Random;
  let fixture: ComponentFixture<Random>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Random]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Random);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should classify the midpoint as upper and a smaller value as lower', () => {
    const draw = spyOn(TestBed.inject(RandomService), 'randomNumber').and.returnValues(5, 4);
    const element = fixture.nativeElement as HTMLElement;
    const button = element.querySelector('button')!;

    button.click();
    fixture.detectChanges();
    expect(draw).toHaveBeenCalledWith(10);
    expect(element.querySelector('.upper')?.textContent).toContain('górna połowa wartości');

    button.click();
    fixture.detectChanges();
    expect(element.querySelector('.lower')?.textContent).toContain('dolna połowa wartości');
  });
});
