'use client';

import { useState, useEffect } from 'react';
import { Habit, Checkin } from '@/app/lib/types';
import { format, subDays, addDays } from 'date-fns';

interface CheckinToggleProps {
  habit: Habit;
}

export default function CheckinToggle({ habit }: CheckinToggleProps) {
  const [checkins, setCheckins] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  // Generate ±7 days from today
  const today = new Date();
  const dates = Array.from({ length: 15 }, (_, i) => {
    const date = subDays(today, 7 - i);
    return format(date, 'yyyy-MM-dd');
  });

  useEffect(() => {
    fetchCheckins();
  }, [habit.id]);

  const fetchCheckins = async () => {
    try {
      const from = dates[0];
      const to = dates[dates.length - 1];
      const response = await fetch(
        `/api/checkins?habitId=${habit.id}&from=${from}&to=${to}`
      );
      const result = await response.json();

      if (response.ok) {
        const checkinMap: Record<string, boolean> = {};
        (result.data || []).forEach((c: Checkin) => {
          checkinMap[c.date] = true;
        });
        setCheckins(checkinMap);
      }
    } catch (err) {
      console.error('Failed to fetch checkins:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleCheckin = async (date: string) => {
    const optimisticValue = !checkins[date];
    setCheckins({ ...checkins, [date]: optimisticValue });

    try {
      const response = await fetch('/api/checkins/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ habit_id: habit.id, date }),
      });

      if (!response.ok) {
        // Revert on error
        setCheckins({ ...checkins, [date]: !optimisticValue });
      }
    } catch (err) {
      // Revert on error
      setCheckins({ ...checkins, [date]: !optimisticValue });
    }
  };

  if (loading) {
    return <div className="text-sm text-gray-500">読み込み中...</div>;
  }

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-gray-700">チェックイン</h4>
      <div className="flex gap-1 overflow-x-auto pb-2">
        {dates.map((date) => {
          const isToday = date === format(today, 'yyyy-MM-dd');
          const isChecked = checkins[date] || false;
          const dayLabel = format(new Date(date), 'M/d');

          return (
            <button
              key={date}
              onClick={() => toggleCheckin(date)}
              className={`
                flex-shrink-0 w-12 h-12 rounded-lg text-xs font-medium transition
                ${isChecked ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'}
                ${isToday ? 'ring-2 ring-blue-500' : ''}
                hover:opacity-80
              `}
              title={date}
            >
              {dayLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
