import { LogEntry } from './models';
import { StatsService } from './stats.service';
import { HOUR, NOW } from '../../testing/fakes';

const log = (actionId: string, timestamp: number, value?: number): LogEntry => ({ id: `${actionId}${timestamp}`, actionId, timestamp, value });

describe('StatsService', () => {
  const stats = new StatsService();
  const logs = [log('feeding', NOW - HOUR), log('feeding', NOW - 4 * HOUR), log('feeding', NOW - 25 * HOUR), log('diaper', NOW - HOUR)];

  it('counts today only for the given action', () => {
    expect(stats.todayCount(logs, 'feeding', NOW)).toBe(2);
    expect(stats.todayCount(logs, 'diaper', NOW)).toBe(1);
    expect(stats.todayCount(logs, 'unknown', NOW)).toBe(0);
  });

  it('builds seven day buckets, oldest first, ending today (Monday)', () => {
    const days = stats.perDay(logs, 'feeding', 7, NOW);
    expect(days.map((d) => d.label)).toEqual(['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon']);
    expect(days.map((d) => d.value)).toEqual([0, 0, 0, 0, 0, 1, 2]);
  });

  it('averages the gap between logs', () => {
    // feeding at -25h, -4h, -1h: gaps of 21h and 3h
    expect(stats.averageGapMs(logs, 'feeding')).toBe(12 * HOUR);
  });

  it('has no average gap with fewer than two logs', () => {
    expect(stats.averageGapMs(logs, 'diaper')).toBeUndefined();
    expect(stats.averageGapMs([], 'feeding')).toBeUndefined();
  });

  it('returns the last values, oldest first, ignoring logs without a value', () => {
    const g = [log('glycemie', 1, 80), log('glycemie', 2), log('glycemie', 3, 85), log('glycemie', 4, 82)];
    expect(stats.values(g, 'glycemie')).toEqual([80, 85, 82]);
    expect(stats.values(g, 'glycemie', 2)).toEqual([85, 82]);
  });
});
