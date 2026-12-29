import {
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ActionStore } from '../core/action-store.service';
import { Clock } from '../core/clock.service';
import { ActionDef, LogEntry } from '../core/models';
import { ActionCardComponent } from '../components/action-card.component';
import { IconComponent } from '../components/icon.component';
import { LatestListComponent } from '../components/latest-list.component';

@Component({
  selector: 'app-today-page',
  standalone: true,
  imports: [
    RouterLink,
    ActionCardComponent,
    IconComponent,
    LatestListComponent,
  ],
  template: ` <header>
      <div>
        <div class="sub">{{ dateLabel() }}</div>
        <h1>Today</h1>
      </div>
      <button type="button" class="edit" (click)="editing.set(!editing())">
        {{ editing() ? 'Done' : 'Edit' }}
      </button>
    </header>
    @if (editing()) {
    <p class="sub">Tap an action to change it.</p>
    }
    <div class="grid">
      @for (a of store.actions(); track a.id) {
      <app-action-card
        [action]="a"
        [lastAt]="store.lastLog(a.id)?.timestamp"
        [lastValue]="store.lastLog(a.id)?.value"
        [now]="now()"
        (tapped)="onTap($event)"
      />
      }
      <a class="add" routerLink="/actions"
        ><app-icon name="plus" /> Add action</a
      >
    </div>
    @if (justLogged(); as entry) {
    <div class="toast" role="status">
      Logged {{ store.actionById(entry.actionId)?.name }}
      <button type="button" (click)="undo(entry)">Undo</button>
    </div>
    }
    <h2>Latest</h2>
    <app-latest-list [entries]="store.latest()" [actions]="store.actions()" />`,
  styles: [
    `
      header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
      }
      .edit {
        background: none;
        border: 0;
        color: #2f6b55;
        font: 800 16px inherit;
        cursor: pointer;
        padding: 8px;
      }
      :host {
        display: block;
        padding: 24px 20px;
      }
      h1 {
        margin: 0;
        font-size: 28px;
      }
      h2 {
        font-size: 17px;
        margin: 20px 0 8px;
      }
      .sub {
        font-size: 13px;
        color: #5b6670;
      }
      .grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-top: 12px;
      }
      .add {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
        height: 148px;
        border: 2px dashed #cfc4b5;
        border-radius: 20px;
        color: #2f6b55;
        font-weight: 800;
        text-decoration: none;
      }
      .toast {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 12px;
        padding: 10px 14px;
        border-radius: 14px;
        background: #1f2a33;
        color: #fff;
        font-size: 14px;
      }
      .toast button {
        background: none;
        border: 0;
        color: #fce8dc;
        font: 800 14px inherit;
        cursor: pointer;
      }
    `,
  ],
})
export class TodayPage implements OnInit, OnDestroy {
  protected readonly store = inject(ActionStore);
  private readonly clock = inject(Clock);
  private readonly router = inject(Router);
  private timer?: ReturnType<typeof setInterval>;
  protected readonly editing = signal(false);

  protected readonly now = signal(this.clock.now());
  protected readonly justLogged = signal<LogEntry | undefined>(undefined);
  protected readonly dateLabel = computed(() =>
    new Date(this.now())
      .toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      })
      .replace(',', '')
  );

  ngOnInit(): void {
    this.timer = setInterval(() => this.now.set(this.clock.now()), 30_000);
  }
  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  async onTap(action: ActionDef): Promise<void> {
    if (this.editing()) {
      await this.router.navigate(['/actions', action.id]);
      this.editing.set(false);
      return;
    }
    if (action.hasValue) {
      await this.router.navigate(['/value', action.id]);
      return;
    }
    const entry = await this.store.log(action.id);
    this.now.set(this.clock.now());
    this.justLogged.set(entry);
  }

  async undo(entry: LogEntry): Promise<void> {
    await this.store.undo(entry.id);
    this.justLogged.set(undefined);
  }
}
