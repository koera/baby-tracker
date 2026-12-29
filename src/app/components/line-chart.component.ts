import { Component, computed, input } from '@angular/core';

const W = 320;
const H = 90;
const PAD = 10;

@Component({
  selector: 'app-line-chart',
  standalone: true,
  template: `@if (points().length >= 2) {
      <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" width="100%" height="110" role="img" [attr.aria-label]="summary()">
        <polyline [attr.points]="polyline()" fill="none" stroke="#9A2F48" stroke-width="3" stroke-linejoin="round" />
        @for (p of points(); track $index) {
          <circle [attr.cx]="p.x" [attr.cy]="p.y" r="4" fill="#9A2F48" />
        }
      </svg>
    } @else {
      <p class="sub">Add at least two values to see a trend.</p>
    }`,
  styles: [`.sub{font-size:13px;color:#5B6670}`],
})
export class LineChartComponent {
  readonly values = input.required<number[]>();
  readonly unit = input('');
  protected readonly W = W;
  protected readonly H = H;

  protected readonly points = computed(() => {
    const v = this.values();
    if (v.length < 2) return [];
    const min = Math.min(...v);
    const range = Math.max(...v) - min || 1;
    return v.map((value, i) => ({
      x: PAD + (i * (W - 2 * PAD)) / (v.length - 1),
      y: H - PAD - ((value - min) / range) * (H - 2 * PAD),
    }));
  });
  protected readonly polyline = computed(() => this.points().map((p) => `${p.x},${p.y}`).join(' '));
  protected readonly summary = computed(() => `Values: ${this.values().join(', ')} ${this.unit()}`.trim());
}
