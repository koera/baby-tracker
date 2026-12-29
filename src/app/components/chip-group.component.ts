import { Component, input, model } from '@angular/core';

export interface ChipOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-chip-group',
  standalone: true,
  template: `<div class="chips">
    @for (o of options(); track o.value) {
      <button type="button" class="chip" [class.on]="o.value === selected()" [attr.aria-pressed]="o.value === selected()" (click)="selected.set(o.value)">{{ o.label }}</button>
    }
  </div>`,
  styles: [`.chips{display:flex;gap:8px;flex-wrap:wrap}.chip{padding:10px 16px;border-radius:999px;border:1px solid #EDE5DA;background:#fff;font:700 14px inherit;color:#1F2A33;cursor:pointer}
    .chip.on{background:#2F6B55;border-color:#2F6B55;color:#fff}`],
})
export class ChipGroupComponent {
  readonly options = input.required<ChipOption[]>();
  readonly selected = model<string>('');
}
