import { Provider } from '@angular/core';
import { ActionDef } from '../app/core/models';
import { Clock } from '../app/core/clock.service';
import { ReminderService } from '../app/core/reminder.service';
import { StorageService } from '../app/core/storage.service';

/** Monday 14 December 2026, 14:32 local time. */
export const NOW = new Date(2026, 11, 14, 14, 32).getTime();
export const HOUR = 3_600_000;
export const MIN = 60_000;

export class FakeStorage {
  data = new Map<string, string>();
  async get<T>(key: string, fallback: T): Promise<T> {
    return this.data.has(key) ? (JSON.parse(this.data.get(key) as string) as T) : fallback;
  }
  async set(key: string, value: unknown): Promise<void> {
    this.data.set(key, JSON.stringify(value));
  }
}

export class FakeReminders {
  scheduled: { actionId: string; from: number }[] = [];
  cancelled: string[] = [];
  async schedule(a: ActionDef, from: number): Promise<void> {
    this.scheduled.push({ actionId: a.id, from });
  }
  async cancel(actionId: string): Promise<void> {
    this.cancelled.push(actionId);
  }
}

export class FakeClock {
  time = NOW;
  now(): number {
    return this.time;
  }
}

export function fakeProviders() {
  const storage = new FakeStorage();
  const reminders = new FakeReminders();
  const clock = new FakeClock();
  const providers: Provider[] = [
    { provide: StorageService, useValue: storage },
    { provide: ReminderService, useValue: reminders },
    { provide: Clock, useValue: clock },
  ];
  return { storage, reminders, clock, providers };
}
export const flush = (): Promise<void> => new Promise((r) => setTimeout(r));
