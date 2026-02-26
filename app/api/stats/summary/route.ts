import { createClient } from '@/app/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { logger, generateRequestId } from '@/app/lib/utils/logger';
import { rateLimit, RATE_LIMITS } from '@/app/lib/utils/rate-limit';
import { calculateStreak, calculateSuccessRate } from '@/app/lib/utils/streak';

export async function GET(request: NextRequest) {
  const requestId = generateRequestId();
  const startTime = Date.now();

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: { message: 'Unauthorized', code: 'UNAUTHORIZED' }, meta: { request_id: requestId } },
        { status: 401 }
      );
    }

    // Rate limiting
    const rateLimitResult = rateLimit(`user:${user.id}:stats-read`, RATE_LIMITS.API_DEFAULT);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: { message: 'Too many requests', code: 'RATE_LIMIT_EXCEEDED' }, meta: { request_id: requestId } },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(request.url);
    const habitId = searchParams.get('habitId');

    if (!habitId) {
      return NextResponse.json(
        { error: { message: 'habitId is required', code: 'MISSING_PARAM' }, meta: { request_id: requestId } },
        { status: 400 }
      );
    }

    // Verify user owns the habit and get habit details
    const { data: habit } = await supabase
      .from('habits')
      .select('*')
      .eq('id', habitId)
      .eq('user_id', user.id)
      .single();

    if (!habit) {
      return NextResponse.json(
        { error: { message: 'Habit not found', code: 'NOT_FOUND' }, meta: { request_id: requestId } },
        { status: 404 }
      );
    }

    // Get all check-ins for this habit
    const { data: checkins, error } = await supabase
      .from('checkins')
      .select('date, completed_at')
      .eq('user_id', user.id)
      .eq('habit_id', habitId)
      .order('date', { ascending: false });

    if (error) {
      logger.error('Failed to fetch checkins for stats', {
        request_id: requestId,
        user_id: user.id,
        habit_id: habitId,
        error: error.message,
      });
      return NextResponse.json(
        { error: { message: 'Failed to fetch stats', code: 'DB_ERROR' }, meta: { request_id: requestId } },
        { status: 500 }
      );
    }

    // Calculate stats
    const streak = calculateStreak(checkins || [], habit.frequency);
    const successRate = calculateSuccessRate(
      checkins || [],
      new Date(habit.start_date),
      habit.frequency
    );

    // Generate simple heatmap (last 30 days)
    const heatmap: Record<string, boolean> = {};
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      heatmap[dateStr] = false;
    }
    (checkins || []).forEach((c) => {
      if (heatmap.hasOwnProperty(c.date)) {
        heatmap[c.date] = true;
      }
    });

    const stats = {
      habit_id: habitId,
      current_streak: streak.current,
      longest_streak: streak.longest,
      success_rate: Math.round(successRate * 10) / 10,
      total_checkins: checkins?.length || 0,
      heatmap,
    };

    const latency = Date.now() - startTime;
    logger.info('Fetched stats summary', {
      request_id: requestId,
      user_id: user.id,
      habit_id: habitId,
      latency,
    });

    return NextResponse.json({ data: stats, meta: { request_id: requestId } });
  } catch (err) {
    const latency = Date.now() - startTime;
    logger.error('Unexpected error in GET /api/stats/summary', {
      request_id: requestId,
      error: err instanceof Error ? err.message : 'Unknown error',
      latency,
    });
    return NextResponse.json(
      { error: { message: 'Internal server error', code: 'INTERNAL_ERROR' }, meta: { request_id: requestId } },
      { status: 500 }
    );
  }
}
