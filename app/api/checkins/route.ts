import { createClient } from '@/app/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { logger, generateRequestId } from '@/app/lib/utils/logger';
import { rateLimit, RATE_LIMITS } from '@/app/lib/utils/rate-limit';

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
    const rateLimitResult = rateLimit(`user:${user.id}:checkins-read`, RATE_LIMITS.API_DEFAULT);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: { message: 'Too many requests', code: 'RATE_LIMIT_EXCEEDED' }, meta: { request_id: requestId } },
        { status: 429 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const habitId = searchParams.get('habitId');
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    if (!habitId) {
      return NextResponse.json(
        { error: { message: 'habitId is required', code: 'MISSING_PARAM' }, meta: { request_id: requestId } },
        { status: 400 }
      );
    }

    // Verify user owns the habit
    const { data: habit } = await supabase
      .from('habits')
      .select('id')
      .eq('id', habitId)
      .eq('user_id', user.id)
      .single();

    if (!habit) {
      return NextResponse.json(
        { error: { message: 'Habit not found', code: 'NOT_FOUND' }, meta: { request_id: requestId } },
        { status: 404 }
      );
    }

    // Build query
    let query = supabase
      .from('checkins')
      .select('*')
      .eq('user_id', user.id)
      .eq('habit_id', habitId)
      .order('date', { ascending: false });

    if (from) {
      query = query.gte('date', from);
    }
    if (to) {
      query = query.lte('date', to);
    }

    const { data: checkins, error } = await query;

    if (error) {
      logger.error('Failed to fetch checkins', {
        request_id: requestId,
        user_id: user.id,
        habit_id: habitId,
        error: error.message,
      });
      return NextResponse.json(
        { error: { message: 'Failed to fetch checkins', code: 'DB_ERROR' }, meta: { request_id: requestId } },
        { status: 500 }
      );
    }

    const latency = Date.now() - startTime;
    logger.info('Fetched checkins', {
      request_id: requestId,
      user_id: user.id,
      habit_id: habitId,
      count: checkins?.length || 0,
      latency,
    });

    return NextResponse.json({ data: checkins, meta: { request_id: requestId } });
  } catch (err) {
    const latency = Date.now() - startTime;
    logger.error('Unexpected error in GET /api/checkins', {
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
