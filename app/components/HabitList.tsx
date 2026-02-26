'use client';

import { useState, useEffect } from 'react';
import { Habit } from '@/app/lib/types';
import { createClient } from '@/app/lib/supabase/client';
import CheckinToggle from './CheckinToggle';
import StatsPanel from './StatsPanel';

export default function HabitList() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newHabit, setNewHabit] = useState({
    title: '',
    frequency: 'daily',
    start_date: new Date().toISOString().split('T')[0],
  });
  const [submitting, setSubmitting] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      const response = await fetch('/api/habits');
      const result = await response.json();

      if (response.ok) {
        setHabits(result.data || []);
      } else {
        setError(result.error?.message || 'Failed to fetch habits');
      }
    } catch (err) {
      setError('Failed to fetch habits');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newHabit),
      });

      const result = await response.json();

      if (response.ok) {
        setHabits([result.data, ...habits]);
        setShowForm(false);
        setNewHabit({
          title: '',
          frequency: 'daily',
          start_date: new Date().toISOString().split('T')[0],
        });
      } else {
        setError(result.error?.message || 'Failed to create habit');
      }
    } catch (err) {
      setError('Failed to create habit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('この習慣を削除しますか？')) return;

    try {
      const response = await fetch(`/api/habits/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setHabits(habits.filter((h) => h.id !== id));
      } else {
        const result = await response.json();
        setError(result.error?.message || 'Failed to delete habit');
      }
    } catch (err) {
      setError('Failed to delete habit');
    }
  };

  const handleArchive = async (id: string) => {
    try {
      const response = await fetch(`/api/habits/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ archived: true }),
      });

      if (response.ok) {
        setHabits(habits.filter((h) => h.id !== id));
      } else {
        const result = await response.json();
        setError(result.error?.message || 'Failed to archive habit');
      }
    } catch (err) {
      setError('Failed to archive habit');
    }
  };

  if (loading) {
    return <div className="text-center py-8">読み込み中...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">習慣リスト</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          {showForm ? 'キャンセル' : '+ 習慣を追加'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-gray-50 p-4 rounded-lg space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              習慣名
            </label>
            <input
              type="text"
              required
              value={newHabit.title}
              onChange={(e) => setNewHabit({ ...newHabit, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="例：英単語10個"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              頻度
            </label>
            <select
              value={newHabit.frequency}
              onChange={(e) => setNewHabit({ ...newHabit, frequency: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="daily">毎日</option>
              <option value="weekly:3">週3回</option>
              <option value="weekly:5">週5回</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              開始日
            </label>
            <input
              type="date"
              required
              value={newHabit.start_date}
              onChange={(e) => setNewHabit({ ...newHabit, start_date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {submitting ? '作成中...' : '作成'}
          </button>
        </form>
      )}

      {habits.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          習慣が登録されていません。「+ 習慣を追加」から始めましょう！
        </div>
      ) : (
        <div className="space-y-3">
          {habits.map((habit) => (
            <div
              key={habit.id}
              className="bg-white border border-gray-200 rounded-lg p-4"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{habit.title}</h3>
                  <p className="text-sm text-gray-600">
                    {habit.frequency === 'daily' ? '毎日' : habit.frequency.replace('weekly:', '週')} ・ 開始日: {habit.start_date}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleArchive(habit.id)}
                    className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                  >
                    アーカイブ
                  </button>
                  <button
                    onClick={() => handleDelete(habit.id)}
                    className="px-3 py-1 text-sm text-red-600 hover:text-red-800"
                  >
                    削除
                  </button>
                </div>
              </div>
              <CheckinToggle habit={habit} />
              <StatsPanel habitId={habit.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
