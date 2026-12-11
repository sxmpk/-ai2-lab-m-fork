import { Component, inject, input, signal } from '@angular/core';
import { Random as RandomService } from '../random';

@Component({
  selector: 'app-random',
  imports: [],
  templateUrl: './random.html',
  styleUrl: './random.css',
})
export class Random {
  readonly max = input(10);
  protected readonly drawn = signal<number | null>(null);
  private readonly random = inject(RandomService);

  protected draw(): void {
    this.drawn.set(this.random.randomNumber(this.max()));
  }
}
