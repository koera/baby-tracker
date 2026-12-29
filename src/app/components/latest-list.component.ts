import { Component, computed, input } from '@angular/core';
import { ActionDef, LogEntry } from '../core/models';
import { formatClock } from '../shared/time';

@Component({
  selector: 'app-latest-list',
  standalone: true,
  template: `@for (row of rows(); track row.id) {
      <div class="row"><b>{{ row.title }}</b><span class="sub">{{ row.time }}</span></div>
    } @empty {
      <p class="sub">Nothing logged yet. Tap an action to start.</p>
    }`,
  styles: [`.row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #EDE5DA;font-size:15px}.sub{font-size:13px;color:#5B6670}`],
})
export class LatestListComponent {
  readonly entries = input.required<LogEntry[]>();
  readonly actions = input.required<ActionDef[]>();

  protected readonly rows = computed(() =>
    this.entries().flatMap((e) => {
      const action = this.actions().find((a) => a.id === e.actionId);
      if (!action) return [];
      const title = e.value !== undefined ? `${action.name} ${e.value}` : action.name;
      return [{ id: e.id, title, time: formatClock(e.timestamp) }];
    }),
  );
}
