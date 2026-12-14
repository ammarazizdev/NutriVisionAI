import {greetingFor, isSameDay, toDayKey, weekOf} from '../src/utils/date';

describe('date utils', () => {
  it('builds a Monday-first week', () => {
    const week = weekOf(new Date(2026, 11, 3)); // Thu 3 Dec 2026
    expect(week).toHaveLength(7);
    expect(week[0]!.getDay()).toBe(1);
    expect(toDayKey(week[0]!)).toBe('2026-11-30');
    expect(toDayKey(week[6]!)).toBe('2026-12-06');
  });

  it('handles Sunday as the last day of the week', () => {
    const week = weekOf(new Date(2026, 11, 6));
    expect(toDayKey(week[0]!)).toBe('2026-11-30');
  });

  it('formats day keys with zero padding', () => {
    expect(toDayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('compares calendar days', () => {
    expect(isSameDay(new Date(2026, 1, 1, 0, 1), new Date(2026, 1, 1, 23, 59))).toBe(true);
    expect(isSameDay(new Date(2026, 1, 1), new Date(2026, 1, 2))).toBe(false);
  });

  it('greets by time of day', () => {
    expect(greetingFor(new Date(2026, 0, 1, 8))).toBe('Good morning!');
    expect(greetingFor(new Date(2026, 0, 1, 14))).toBe('Good afternoon!');
    expect(greetingFor(new Date(2026, 0, 1, 20))).toBe('Good evening!');
  });
});
