import { Injectable } from '@angular/core';
import { startOfDay } from '../shared/time';
import { LogEntry } from './models';


export interface DayCount {
  label: string;
  value: number;
}

@Injectable({ providedIn: 'root' })
export class StatsService {
  private forAction(logs: LogEntry[], actionId: string): LogEntry[] {
    return logs.filter((l) => l.actionId === actionId).sort((a, b) => a.timestamp - b.timestamp);
  }

  todayCount(logs: LogEntry[], actionId: string, now: number): number {
    const start = startOfDay(now);
    return this.forAction(logs, actionId).filter((l) => l.timestamp >= start).length;
  }

  /** Counts for the last `days` days, oldest first, ending with today. */
  perDay(logs: LogEntry[], actionId: string, days: number, now: number): DayCount[] {
    const today = startOfDay(now);
    const own = this.forAction(logs, actionId);
    const result: DayCount[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const from = new Date(today);
      from.setDate(from.getDate() - i);
      const to = new Date(from);
      to.setDate(to.getDate() + 1);
      result.push({
        label: from.toLocaleDateString('en-GB', { weekday: 'short' }),
        value: own.filter((l) => l.timestamp >= from.getTime() && l.timestamp < to.getTime()).length,
      });
    }
    return result;
  }

  /** Mean time between two consecutive logs in ms, or undefined with fewer than two logs. */
  averageGapMs(logs: LogEntry[], actionId: string): number | undefined {
    const own = this.forAction(logs, actionId);
    if (own.length < 2) return undefined;
    return (own[own.length - 1].timestamp - own[0].timestamp) / (own.length - 1);
  }

  /** The last `limit` recorded values, oldest first. */
  values(logs: LogEntry[], actionId: string, limit = 7): number[] {
    return this.forAction(logs, actionId)
      .filter((l) => l.value !== undefined)
      .slice(-limit)
      .map((l) => l.value as number);
  }
}
