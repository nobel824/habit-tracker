'use client';

import { useState } from 'react';
import Link from 'next/link';
import { format, subDays } from 'date-fns';

interface DemoHabit {
  id: string;
  title: string;
  frequency: string;
  start_date: string;
  checkins: Set<string>;
}

export default function DemoPage() {
  const [habits, setHabits] = useState<DemoHabit[]>([
    {
      id: '1',
      title: '英単語10個',
      frequency: 'daily',
      start_date: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
      checkins: new Set([
        format(new Date(), 'yyyy-MM-dd'),
        format(subDays(new Date(), 1), 'yyyy-MM-dd'),
        format(subDays(new Date(), 2), 'yyyy-MM-dd'),
      ]),
    },
    {
      id: '2',
      title: '運動30分',
      frequency: 'daily',
      start_date: format(subDays(new Date(), 20), 'yyyy-MM-dd'),
      checkins: new Set([
        format(new Date(), 'yyyy-MM-dd'),
        format(subDays(new Date(), 1), 'yyyy-MM-dd'),
      ]),
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [newHabitTitle, setNewHabitTitle] = useState('');

  const toggleCheckin = (habitId: string, date: string) => {
    setHabits(habits.map(h => {
      if (h.id === habitId) {
        const newCheckins = new Set(h.checkins);
        if (newCheckins.has(date)) {
          newCheckins.delete(date);
        } else {
          newCheckins.add(date);
        }
        return { ...h, checkins: newCheckins };
      }
      return h;
    }));
  };

  const addHabit = () => {
    if (!newHabitTitle.trim()) return;

    const newHabit: DemoHabit = {
      id: Date.now().toString(),
      title: newHabitTitle,
      frequency: 'daily',
      start_date: format(new Date(), 'yyyy-MM-dd'),
      checkins: new Set(),
    };

    setHabits([newHabit, ...habits]);
    setNewHabitTitle('');
    setShowForm(false);
  };

  const deleteHabit = (id: string) => {
    if (confirm('この習慣を削除しますか？')) {
      setHabits(habits.filter(h => h.id !== id));
    }
  };

  const calculateStats = (habit: DemoHabit) => {
    const today = new Date();
    const daysSinceStart = Math.floor(
      (today.getTime() - new Date(habit.start_date).getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

    const successRate = Math.round((habit.checkins.size / daysSinceStart) * 100);

    // Calculate current streak
    let currentStreak = 0;
    const todayStr = format(today, 'yyyy-MM-dd');
    const yesterdayStr = format(subDays(today, 1), 'yyyy-MM-dd');

    if (habit.checkins.has(todayStr) || habit.checkins.has(yesterdayStr)) {
      for (let i = 0; i < 100; i++) {
        const dateStr = format(subDays(today, i), 'yyyy-MM-dd');
        if (habit.checkins.has(dateStr)) {
          currentStreak++;
        } else {
          break;
        }
      }
    }

    return { successRate, currentStreak, total: habit.checkins.size };
  };

  const generateDates = () => {
    const today = new Date();
    return Array.from({ length: 15 }, (_, i) => {
      const date = subDays(today, 7 - i);
      return format(date, 'yyyy-MM-dd');
    });
  };

  const dates = generateDates();

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">習慣トラッカー（デモモード）</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 bg-yellow-100 px-3 py-1 rounded">
                デモ（データは保存されません）
              </span>
              <Link
                href="/"
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                ホームに戻る
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h2 className="font-semibold text-blue-900 mb-2">👋 デモモードへようこそ！</h2>
          <p className="text-sm text-blue-800">
            このページでは習慣トラッカーの機能を自由に試すことができます。
            データは保存されませんが、すべての機能が動作します。
          </p>
        </div>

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

          {showForm && (
            <div className="bg-gray-50 p-4 rounded-lg space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  習慣名
                </label>
                <input
                  type="text"
                  value={newHabitTitle}
                  onChange={(e) => setNewHabitTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="例：読書30分"
                  onKeyPress={(e) => e.key === 'Enter' && addHabit()}
                />
              </div>
              <button
                onClick={addHabit}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                作成
              </button>
            </div>
          )}

          {habits.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              習慣が登録されていません。「+ 習慣を追加」から始めましょう！
            </div>
          ) : (
            <div className="space-y-3">
              {habits.map((habit) => {
                const stats = calculateStats(habit);
                return (
                  <div
                    key={habit.id}
                    className="bg-white border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-lg">{habit.title}</h3>
                        <p className="text-sm text-gray-600">
                          毎日 ・ 開始日: {habit.start_date}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteHabit(habit.id)}
                        className="px-3 py-1 text-sm text-red-600 hover:text-red-800"
                      >
                        削除
                      </button>
                    </div>

                    {/* Checkin Toggle */}
                    <div className="space-y-2 mb-3">
                      <h4 className="text-sm font-medium text-gray-700">チェックイン</h4>
                      <div className="flex gap-1 overflow-x-auto pb-2">
                        {dates.map((date) => {
                          const isToday = date === format(new Date(), 'yyyy-MM-dd');
                          const isChecked = habit.checkins.has(date);
                          const dayLabel = format(new Date(date), 'M/d');

                          return (
                            <button
                              key={date}
                              onClick={() => toggleCheckin(habit.id, date)}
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

                    {/* Stats Panel */}
                    <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                      <div className="bg-blue-50 rounded-lg p-3">
                        <div className="text-2xl font-bold text-blue-600">{stats.currentStreak}</div>
                        <div className="text-xs text-gray-600">現在の連続</div>
                      </div>
                      <div className="bg-green-50 rounded-lg p-3">
                        <div className="text-2xl font-bold text-green-600">{stats.successRate}%</div>
                        <div className="text-xs text-gray-600">達成率</div>
                      </div>
                      <div className="bg-orange-50 rounded-lg p-3">
                        <div className="text-2xl font-bold text-orange-600">{stats.total}</div>
                        <div className="text-xs text-gray-600">総チェック数</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-8 bg-gray-100 rounded-lg p-6">
          <h3 className="font-semibold text-lg mb-3">💡 実際のアプリを使うには</h3>
          <p className="text-sm text-gray-700 mb-4">
            デモモードを気に入っていただけましたか？実際のアプリではデータが保存され、さらに多くの機能が使えます：
          </p>
          <ul className="text-sm text-gray-700 space-y-2 mb-4">
            <li>✅ データの永続化（習慣とチェックインが保存されます）</li>
            <li>✅ アカウント管理（複数デバイスで同期）</li>
            <li>✅ Pro機能（無制限の習慣、メールリマインド）</li>
          </ul>
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-900">セットアップ方法（どちらか選択）：</p>
            <div className="space-y-1 text-sm text-gray-700">
              <p><strong>簡単：</strong> SETUP_CLOUD.md を見てSupabase Cloudを使う（5分）</p>
              <p><strong>ローカル：</strong> SETUP_LOCAL.md を見てDocker + Supabaseを使う</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
