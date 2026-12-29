import { Component, computed, input, output, signal } from '@angular/core';
import { ActionDef, NewAction } from '../core/models';
import { ACTION_ICON_CHOICES } from '../shared/icons';
import { ChipGroupComponent, ChipOption } from './chip-group.component';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-action-form',
  standalone: true,
  imports: [IconComponent, ChipGroupComponent],
  template: `<form (submit)="submit($event)">
    <label for="name">Name</label>
    <input id="name" [value]="name()" (input)="name.set(read($event))" />

    <div class="label" id="icon-label">Icon</div>
    <div class="icons" role="group" aria-labelledby="icon-label">
      @for (i of icons; track i) {
      <button
        type="button"
        class="pick"
        [class.on]="i === icon()"
        [attr.aria-label]="i"
        [attr.aria-pressed]="i === icon()"
        (click)="icon.set(i)"
      >
        <app-icon [name]="i" />
      </button>
      }
    </div>

    <label class="toggle"
      ><span>Record a value each time</span
      ><input
        id="hasValue"
        type="checkbox"
        [checked]="hasValue()"
        (change)="hasValue.set(checked($event))"
    /></label>
    @if (hasValue()) {
    <label for="unit">Unit, for example mg/dL</label>
    <input id="unit" [value]="unit()" (input)="unit.set(read($event))" />
    }

    <div class="label" id="interval-label">Remind me if not done every</div>
    <app-chip-group
      aria-labelledby="interval-label"
      [options]="intervals()"
      [(selected)]="interval"
    />

    <button type="submit" class="save" [disabled]="!valid()">
      {{ action() ? 'Save changes' : 'Save action' }}
    </button>
  </form>`,
  styles: [
    `
      form {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      label,
      .label {
        font-weight: 800;
        font-size: 15px;
      }
      input:not([type='checkbox']) {
        height: 52px;
        border-radius: 14px;
        border: 1px solid #cfc4b5;
        padding: 0 14px;
        font: inherit;
        font-size: 17px;
        background: #fff;
      }
      .toggle {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .toggle input {
        width: 22px;
        height: 22px;
        accent-color: #2f6b55;
      }
      .icons {
        display: flex;
        gap: 10px;
      }
      .pick {
        background: none;
        border: 2px solid transparent;
        border-radius: 16px;
        padding: 0;
        cursor: pointer;
      }
      .pick.on {
        border-color: #2f6b55;
      }
      .save {
        height: 56px;
        border-radius: 16px;
        border: 0;
        background: #2f6b55;
        color: #fff;
        font: 800 17px inherit;
        cursor: pointer;
      }
      .save:disabled {
        opacity: 0.4;
        cursor: default;
      }
    `,
  ],
})
export class ActionFormComponent {
  readonly saved = output<NewAction>();
  readonly action = input<ActionDef | undefined>();
  private readonly extraInterval = signal('');

  protected readonly icons = ACTION_ICON_CHOICES;
  protected readonly intervals = computed<ChipOption[]>(() => {
    const list: ChipOption[] = [
      { label: 'Off', value: '' },
      { label: '2h', value: '2' },
      { label: '3h', value: '3' },
      { label: '4h', value: '4' },
      { label: '6h', value: '6' },
    ];
    const extra = this.extraInterval();
    if (extra && !list.some((o) => o.value === extra)) {
      list.push({ label: `${extra}h`, value: extra });
      list.sort((a, b) => Number(a.value) - Number(b.value));
    }
    return list;
  });

  ngOnInit(): void {
    const a = this.action();
    if (!a) return;
    this.name.set(a.name);
    this.icon.set(a.icon);
    this.hasValue.set(a.hasValue);
    this.unit.set(a.unit ?? '');
    const interval = a.intervalHours ? String(a.intervalHours) : '';
    this.interval.set(interval);
    this.extraInterval.set(interval);
  }

  readonly name = signal('');
  readonly icon = signal<(typeof ACTION_ICON_CHOICES)[number]>('bottle');
  readonly hasValue = signal(false);
  readonly unit = signal('');
  readonly interval = signal('3');
  protected readonly valid = computed(() => this.name().trim().length > 0);

  protected read(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }
  protected checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }

  submit(e?: Event): void {
    e?.preventDefault();
    if (!this.valid()) return;
    const unit = this.unit().trim();
    const hours = Number(this.interval());
    this.saved.emit({
      name: this.name().trim(),
      icon: this.icon(),
      hasValue: this.hasValue(),
      ...(this.hasValue() && unit ? { unit } : {}),
      ...(hours > 0 ? { intervalHours: hours } : {}),
    });
  }
}
