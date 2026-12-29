import { Injectable, computed, inject, signal } from '@angular/core';
import { Clock } from './clock.service';
import { ActionDef, DEFAULT_ACTIONS, LogEntry, NewAction } from './models';
import { ReminderService } from './reminder.service';
import { StorageService } from './storage.service';

const ACTIONS_KEY = 'actions';
const LOGS_KEY = 'logs';

function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

@Injectable({ providedIn: 'root' })
export class ActionStore {
  private readonly storage = inject(StorageService);
  private readonly clock = inject(Clock);
  private readonly reminders = inject(ReminderService);

  readonly actions = signal<ActionDef[]>([]);
  readonly logs = signal<LogEntry[]>([]);
  /** The five most recent entries, newest first. */
  readonly latest = computed(() =>
    [...this.logs()].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5)
  );

  async load(): Promise<void> {
    this.actions.set(await this.storage.get(ACTIONS_KEY, DEFAULT_ACTIONS));
    this.logs.set(await this.storage.get<LogEntry[]>(LOGS_KEY, []));
  }

  actionById(id: string): ActionDef | undefined {
    return this.actions().find((a) => a.id === id);
  }

  lastLog(actionId: string): LogEntry | undefined {
    let last: LogEntry | undefined;
    for (const e of this.logs()) {
      if (e.actionId === actionId && (!last || e.timestamp > last.timestamp))
        last = e;
    }
    return last;
  }

  async addAction(input: NewAction): Promise<ActionDef> {
    const action: ActionDef = { ...input, id: newId() };
    this.actions.update((list) => [...list, action]);
    await this.storage.set(ACTIONS_KEY, this.actions());
    return action;
  }

  async updateAction(
    id: string,
    changes: NewAction
  ): Promise<ActionDef | undefined> {
    if (!this.actionById(id)) return undefined;
    const updated: ActionDef = { ...changes, id };
    this.actions.update((list) => list.map((a) => (a.id === id ? updated : a)));
    await this.storage.set(ACTIONS_KEY, this.actions());
    const last = this.lastLog(id);
    if (updated.intervalHours && last)
      await this.reminders.schedule(updated, last.timestamp);
    else await this.reminders.cancel(id);
    return updated;
  }

  async log(actionId: string, value?: number): Promise<LogEntry> {
    const entry: LogEntry = {
      id: newId(),
      actionId,
      timestamp: this.clock.now(),
      ...(value !== undefined ? { value } : {}),
    };
    this.logs.update((list) => [...list, entry]);
    await this.storage.set(LOGS_KEY, this.logs());
    const action = this.actionById(actionId);
    if (action) await this.reminders.schedule(action, entry.timestamp);
    return entry;
  }

  async undo(entryId: string): Promise<void> {
    const entry = this.logs().find((e) => e.id === entryId);
    if (!entry) return;
    this.logs.update((list) => list.filter((e) => e.id !== entryId));
    await this.storage.set(LOGS_KEY, this.logs());
    const action = this.actionById(entry.actionId);
    if (!action) return;
    const previous = this.lastLog(action.id);
    if (previous) await this.reminders.schedule(action, previous.timestamp);
    else await this.reminders.cancel(action.id);
  }
}
