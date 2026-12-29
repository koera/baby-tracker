import { formatClock, formatDuration, startOfDay } from './time';

describe('time helpers', () => {
  it.each([
    [0, '<1m'],
    [59_000, '<1m'],
    [35 * 60_000, '35m'],
    [80 * 60_000, '1h 20m'],
    [2 * 3_600_000, '2h'],
    [27 * 3_600_000, '1d 3h'],
    [48 * 3_600_000, '2d'],
    [-5000, '<1m'],
  ])('formatDuration(%d) = %s', (ms, expected) => expect(formatDuration(ms)).toBe(expected));

  it('formats a clock time with leading zeros', () => {
    expect(formatClock(new Date(2026, 11, 14, 7, 5).getTime())).toBe('07:05');
  });

  it('finds the start of the local day', () => {
    const start = startOfDay(new Date(2026, 11, 14, 14, 32).getTime());
    expect(start).toBe(new Date(2026, 11, 14).getTime());
  });
});
