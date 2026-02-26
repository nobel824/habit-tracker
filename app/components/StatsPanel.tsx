'use client';

import { useState, useEffect } from 'react';

interface StatsPanelProps {
  habitId: string;
}

interface Stats {
  habit_id: string;
  current_streak: number;
  longest_streak: number;
  success_rate: number;
  total_checkins: number;
  heatmap: Record<string, boolean>;
}

export default function StatsPanel({ habitId }: StatsPanelProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [habitId]);

  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/stats/summary?habitId=${habitId}`);
      const result = await response.json();

      if (response.ok) {
        setStats(result.data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-gray-500">統計を読み込み中...</div>;
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="mt-3 grid grid-cols-4 gap-3 text-center">
      <div className="bg-blue-50 rounded-lg p-3">
        <div className="text-2xl font-bold text-blue-600">{stats.current_streak}</div>
        <div className="text-xs text-gray-600">現在の連続</div>
      </div>
      <div className="bg-purple-50 rounded-lg p-3">
        <div className="text-2xl font-bold text-purple-600">{stats.longest_streak}</div>
        <div className="text-xs text-gray-600">最長連続</div>
      </div>
      <div className="bg-green-50 rounded-lg p-3">
        <div className="text-2xl font-bold text-green-600">{stats.success_rate}%</div>
        <div className="text-xs text-gray-600">達成率</div>
      </div>
      <div className="bg-orange-50 rounded-lg p-3">
        <div className="text-2xl font-bold text-orange-600">{stats.total_checkins}</div>
        <div className="text-xs text-gray-600">総チェック数</div>
      </div>
    </div>
  );
}
