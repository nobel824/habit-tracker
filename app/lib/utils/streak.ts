import { format, subDays, parseISO, isAfter, isBefore, startOfDay } from 'date-fns';

export interface CheckinRecord {
  date: string; // YYYY-MM-DD format
  completed_at: string;
}

export interface StreakResult {
  current: number;
  longest: number;
}

/**
 * Calculate current and longest streak from check-in records
 * @param checkins - Array of check-in records (must be sorted by date DESC)
 * @param frequency - 'daily' or 'weekly:N'
 */
export function calculateStreak(
  checkins: CheckinRecord[],
  frequency: string = 'daily'
): StreakResult {
  if (checkins.length === 0) {
    return { current: 0, longest: 0 };
  }

  // Sort by date descending (most recent first)
  const sorted = [...checkins].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  const today = startOfDay(new Date());
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let expectedDate = today;
  let isCurrentStreakActive = true;

  // For daily habits
  if (frequency === 'daily') {
    for (const checkin of sorted) {
      const checkinDate = startOfDay(parseISO(checkin.date));

      if (checkinDate.getTime() === expectedDate.getTime()) {
        tempStreak++;
        if (isCurrentStreakActive) {
          currentStreak = tempStreak;
        }
        expectedDate = subDays(expectedDate, 1);
      } else if (isBefore(checkinDate, expectedDate)) {
        // Gap found
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
        expectedDate = subDays(checkinDate, 1);
        isCurrentStreakActive = false; // We've hit a gap, so current streak ends
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    // If no check-in today or yesterday, current streak is 0
    const latestDate = startOfDay(parseISO(sorted[0].date));
    const yesterday = subDays(today, 1);
    if (latestDate.getTime() < yesterday.getTime()) {
      currentStreak = 0;
    }
  }

  // For weekly habits (simplified: just count consecutive weeks with check-ins)
  // Full implementation would need week boundaries

  return {
    current: currentStreak,
    longest: longestStreak,
  };
}

/**
 * Calculate success rate for a given period
 * @param checkins - Check-in records
 * @param startDate - Period start date
 * @param frequency - 'daily' or 'weekly:N'
 */
export function calculateSuccessRate(
  checkins: CheckinRecord[],
  startDate: Date,
  frequency: string = 'daily'
): number {
  const today = new Date();
  const start = startOfDay(startDate);
  const daysSinceStart = Math.floor(
    (today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  ) + 1;

  if (daysSinceStart <= 0) return 0;

  const checkinDates = new Set(
    checkins
      .filter(c => c.date >= format(start, 'yyyy-MM-dd'))
      .map(c => c.date)
  );

  if (frequency === 'daily') {
    return (checkinDates.size / daysSinceStart) * 100;
  }

  // For weekly habits, calculate based on week targets
  const match = frequency.match(/^weekly:(\d+)$/);
  if (match) {
    const targetPerWeek = parseInt(match[1], 10);
    const weeks = Math.ceil(daysSinceStart / 7);
    const expectedTotal = weeks * targetPerWeek;
    return (checkinDates.size / expectedTotal) * 100;
  }

  return 0;
}
