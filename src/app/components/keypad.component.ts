import { Component, model } from '@angular/core';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];
const MAX_LENGTH = 6;

@Component({
  selector: 'app-keypad',
  standalone: true,
  template: `<div class="pad">
    @for (k of keys; track k) {
      <button type="button" class="key" [attr.aria-label]="k === '⌫' ? 'Delete' : null" (click)="press(k)">{{ k }}</button>
    }
  </div>`,
  styles: [`.pad{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
    .key{height:60px;border-radius:16px;border:1px solid #EDE5DA;background:#fff;font:700 24px inherit;color:#1F2A33;cursor:pointer}`],
})
export class KeypadComponent {
  /** The number typed so far, as text (two-way bindable). */
  readonly text = model('');
  protected readonly keys = KEYS;

  press(key: string): void {
    const t = this.text();
    if (key === '⌫') return this.text.set(t.slice(0, -1));
    if (key === '.') {
      if (t.includes('.')) return;
      return this.text.set(t === '' ? '0.' : t + '.');
    }
    if (t.length >= MAX_LENGTH) return;
    this.text.set(t === '0' ? key : t + key);
  }
}
