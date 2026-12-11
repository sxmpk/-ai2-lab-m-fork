import { TestBed } from '@angular/core/testing';

import { Random } from './random';

describe('Random', () => {
  let service: Random;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Random);
  });

  describe('randomNumber', () => {
    it('should return between 1-100', () => {
      const max = 100;
      for (let i = 0; i < 10; i++) {
        const drawn = service.randomNumber(max);
        expect(drawn).toBeLessThanOrEqual(max);
        expect(drawn).toBeGreaterThanOrEqual(1);
        expect(Math.round(drawn)).withContext('Must be integer').toEqual(drawn);
      }
    });

    it('should return values [1,2,3] only', () => {
      const max = 3;
      const possibleValues = [1, 2, 3];
      for (let i = 0; i < 10; i++) {
        expect(possibleValues).toContain(service.randomNumber(max));
      }
    });
  });
});
