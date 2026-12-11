import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-list',
  imports: [FormsModule],
  templateUrl: './list.html',
  styleUrl: './list.css',
})
export class List {
  protected readonly elements: string[] = [];
  protected inputText = '';

  protected add(form: NgForm): void {
    if (!this.inputText.trim()) return;

    this.elements.push(this.inputText);
    form.resetForm({ text: '' });
  }

  protected remove(index: number): void {
    this.elements.splice(index, 1);
  }
}
