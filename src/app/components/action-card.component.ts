import { Component, computed, input, output } from '@angular/core';
import { ActionDef } from '../core/models';
import { formatDuration } from '../shared/time';
import { IconComponent } from './icon.component';

const HOUR = 3_600_000;

@Component({
  selector: 'app-action-card',
  standalone: true,
  imports: [IconComponent],
  template: `<button
    type="button"
    class="card"
    [class.due]="due()"
    (click)="tapped.emit(action())"
  >
    <app-icon [name]="action().icon" />
    <span class="name">{{ action().name }}</span>
    <span class="sub">{{ lastText() }}</span>
    @if (due()) {
      <span class="badge">Due now</span>
    } @else if (nextText()) {
      <span class="sub">{{ nextText() }}</span>
    }
  </button>`,
  styles: [
    `
      .card {
        width: 100%;
        height: 148px;
        box-sizing: border-box;
        padding: 14px;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
        background: #fff;
        border: 1px solid #ede5da;
        border-radius: 20px;
        font: inherit;
        color: inherit;
        text-align: left;
        cursor: pointer;
      }
      .card.due {
        border: 2px solid #e08a55;
      }
      .name {
        font-weight: 800;
        font-size: 17px;
        margin-top: 4px;
      }
      .sub {
        font-size: 13px;
        font-weight: 500;
        color: #5b6670;
      }
      .badge {
        padding: 3px 10px;
        border-radius: 999px;
        background: #fce8dc;
        color: #8a3b12;
        font-weight: 800;
        font-size: 12px;
      }
    `,
  ],
})
export class ActionCardComponent {
  readonly action = input.required<ActionDef>();
  /** Templates turn `log?.timestamp` into null, so accept null as "never done". */
  readonly lastAt = input<number | null | undefined>();
  readonly lastValue = input<number | null | undefined>();
  readonly now = input.required<number>();
  readonly tapped = output<ActionDef>();

  private readonly dueAt = computed(() => {
    const last = this.lastAt();
    const hours = this.action().intervalHours;
    return last != null && hours ? last + hours * HOUR : undefined;
  });
  protected readonly due = computed(() => {
    const at = this.dueAt();
    return at !== undefined && this.now() >= at;
  });
  protected readonly lastText = computed(() => {
    const last = this.lastAt();
    if (last == null) return 'Not done yet';
    const value = this.lastValue();
    const unit = this.action().unit;
    const prefix = value != null ? `${value}${unit ? ' ' + unit : ''}, ` : '';
    return `Last: ${prefix}${formatDuration(this.now() - last)} ago`;
  });
  protected readonly nextText = computed(() => {
    const at = this.dueAt();
    if (at !== undefined) return `Next in ${formatDuration(at - this.now())}`;
    return this.action().hasValue ? 'Tap to add a value' : '';
  });
}
