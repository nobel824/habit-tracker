import { describe, it, expect } from 'vitest';
import { calculateStreak, calculateSuccessRate, CheckinRecord } from '@/app/lib/utils/streak';
import { subDays, format } from 'date-fns';

describe('calculateStreak', () => {
  it('should return 0 for empty checkins', () => {
    const result = calculateStreak([]);
    expect(result).toEqual({ current: 0, longest: 0 });
  });

  it('should calculate current streak of 3 days', () => {
    const today = new Date();
    const checkins: CheckinRecord[] = [
      { date: format(today, 'yyyy-MM-dd'), completed_at: new Date().toISOString() },
      { date: format(subDays(today, 1), 'yyyy-MM-dd'), completed_at: new Date().toISOString() },
      { date: format(subDays(today, 2), 'yyyy-MM-dd'), completed_at: new Date().toISOString() },
    ];

    const result = calculateStreak(checkins, 'daily');
    expect(result.current).toBe(3);
  });

  it('should return 0 current streak if no check-in today or yesterday', () => {
    const checkins: CheckinRecord[] = [
      { date: format(subDays(new Date(), 3), 'yyyy-MM-dd'), completed_at: new Date().toISOString() },
    ];

    const result = calculateStreak(checkins, 'daily');
    expect(result.current).toBe(0);
  });

  it('should calculate longest streak correctly', () => {
    const today = new Date();
    const checkins: CheckinRecord[] = [
      // Current streak: 2 days
      { date: format(today, 'yyyy-MM-dd'), completed_at: new Date().toISOString() },
      { date: format(subDays(today, 1), 'yyyy-MM-dd'), completed_at: new Date().toISOString() },
      // Gap
      // Past streak: 4 days
      { date: format(subDays(today, 5), 'yyyy-MM-dd'), completed_at: new Date().toISOString() },
      { date: format(subDays(today, 6), 'yyyy-MM-dd'), completed_at: new Date().toISOString() },
      { date: format(subDays(today, 7), 'yyyy-MM-dd'), completed_at: new Date().toISOString() },
      { date: format(subDays(today, 8), 'yyyy-MM-dd'), completed_at: new Date().toISOString() },
    ];

    const result = calculateStreak(checkins, 'daily');
    expect(result.current).toBe(2);
    expect(result.longest).toBe(4);
  });
});

describe('calculateSuccessRate', () => {
  it('should return 100% for perfect daily habit', () => {
    const startDate = subDays(new Date(), 9); // 10 days ago
    const checkins: CheckinRecord[] = Array.from({ length: 10 }, (_, i) => ({
      date: format(subDays(new Date(), 9 - i), 'yyyy-MM-dd'),
      completed_at: new Date().toISOString(),
    }));

    const rate = calculateSuccessRate(checkins, startDate, 'daily');
    expect(rate).toBe(100);
  });

  it('should return 50% for half completion', () => {
    const startDate = subDays(new Date(), 9); // 10 days ago
    const checkins: CheckinRecord[] = Array.from({ length: 5 }, (_, i) => ({
      date: format(subDays(new Date(), 9 - i * 2), 'yyyy-MM-dd'),
      completed_at: new Date().toISOString(),
    }));

    const rate = calculateSuccessRate(checkins, startDate, 'daily');
    expect(rate).toBe(50);
  });

  it('should calculate success rate for weekly habit', () => {
    const startDate = subDays(new Date(), 13); // 2 weeks ago
    // Target: weekly:3 → 6 check-ins expected over 2 weeks
    const checkins: CheckinRecord[] = Array.from({ length: 4 }, (_, i) => ({
      date: format(subDays(new Date(), i * 3), 'yyyy-MM-dd'),
      completed_at: new Date().toISOString(),
    }));

    const rate = calculateSuccessRate(checkins, startDate, 'weekly:3');
    // 4 check-ins / 6 expected = 66.67%
    expect(rate).toBeCloseTo(66.67, 1);
  });
});
