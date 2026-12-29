import { Component, computed, input } from '@angular/core';
import { DayCount } from '../core/stats.service';

const MAX_HEIGHT = 120;

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  template: `<div class="bars" role="img" [attr.aria-label]="summary()">
    @for (b of bars(); track $index) {
      <div class="col">
        <div class="bar" [class.today]="$last" [style.height.px]="b.height"></div>
        <span class="sub">{{ b.label }}</span>
      </div>
    }
  </div>`,
  styles: [`.bars{display:flex;gap:6px;align-items:flex-end;height:${MAX_HEIGHT + 24}px}.col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px}
    .bar{width:70%;background:#8FB8A8;border-radius:8px 8px 2px 2px}.bar.today{background:#2F6B55}.sub{font-size:13px;color:#5B6670}`],
})
export class BarChartComponent {
  readonly data = input.required<DayCount[]>();

  protected readonly bars = computed(() => {
    const max = Math.max(1, ...this.data().map((d) => d.value));
    return this.data().map((d) => ({ label: d.label, height: Math.round((d.value / max) * MAX_HEIGHT) }));
  });
  protected readonly summary = computed(() => this.data().map((d) => `${d.label} ${d.value}`).join(', '));
}
