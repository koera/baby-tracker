import { Component, computed, inject, signal } from '@angular/core';
import { ActionStore } from '../core/action-store.service';
import { Clock } from '../core/clock.service';
import { StatsService } from '../core/stats.service';
import { formatDuration } from '../shared/time';
import { BarChartComponent } from '../components/bar-chart.component';
import { ChipGroupComponent } from '../components/chip-group.component';
import { LineChartComponent } from '../components/line-chart.component';

@Component({
  selector: 'app-stats-page',
  standalone: true,
  imports: [ChipGroupComponent, BarChartComponent, LineChartComponent],
  template: `<h1>Statistics</h1>
    @if (selected(); as a) {
      <app-chip-group [options]="options()" [selected]="a.id" (selectedChange)="selectedId.set($event)" />
      <div class="kpis">
        <div class="kpi"><div class="sub">Today</div><b>{{ today() }}</b></div>
        <div class="kpi"><div class="sub">Avg gap</div><b>{{ avgGap() }}</b></div>
        <div class="kpi"><div class="sub">Last</div><b>{{ last() }}</b></div>
      </div>
      <section class="card"><h2>{{ a.name }} per day, last 7 days</h2><app-bar-chart [data]="perDay()" /></section>
      @if (a.hasValue) {
        <section class="card"><h2>{{ a.name }} ({{ a.unit }})</h2><app-line-chart [values]="values()" [unit]="a.unit ?? ''" /></section>
      }
    } @else {
      <p class="sub">Add an action to see statistics.</p>
    }`,
  styles: [`:host{display:block;padding:24px 20px}h1{margin:0 0 12px;font-size:28px}h2{margin:0 0 12px;font-size:16px}.sub{font-size:13px;color:#5B6670}
    .kpis{display:flex;gap:10px;margin:14px 0}.kpi{flex:1;padding:12px;background:#fff;border:1px solid #EDE5DA;border-radius:20px}.kpi b{font-size:22px}
    .card{padding:16px;margin-bottom:14px;background:#fff;border:1px solid #EDE5DA;border-radius:20px}`],
})
export class StatsPage {
  private readonly store = inject(ActionStore);
  private readonly stats = inject(StatsService);
  private readonly clock = inject(Clock);

  protected readonly selectedId = signal('');
  protected readonly selected = computed(() => this.store.actions().find((a) => a.id === this.selectedId()) ?? this.store.actions()[0]);
  protected readonly options = computed(() => this.store.actions().map((a) => ({ label: a.name, value: a.id })));

  private readonly id = computed(() => this.selected()?.id ?? '');
  protected readonly today = computed(() => this.stats.todayCount(this.store.logs(), this.id(), this.clock.now()));
  protected readonly avgGap = computed(() => {
    const gap = this.stats.averageGapMs(this.store.logs(), this.id());
    return gap === undefined ? '–' : formatDuration(gap);
  });
  protected readonly last = computed(() => {
    const entry = this.store.lastLog(this.id());
    return entry ? formatDuration(this.clock.now() - entry.timestamp) : '–';
  });
  protected readonly perDay = computed(() => this.stats.perDay(this.store.logs(), this.id(), 7, this.clock.now()));
  protected readonly values = computed(() => this.stats.values(this.store.logs(), this.id()));
}
