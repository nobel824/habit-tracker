import { createClient } from '@/app/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { logger, generateRequestId } from '@/app/lib/utils/logger';
import { rateLimit, RATE_LIMITS } from '@/app/lib/utils/rate-limit';
import { z } from 'zod';

const toggleCheckinSchema = z.object({
  habit_id: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function POST(request: NextRequest) {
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
    const rateLimitResult = rateLimit(`user:${user.id}:checkins-write`, RATE_LIMITS.API_DEFAULT);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: { message: 'Too many requests', code: 'RATE_LIMIT_EXCEEDED' }, meta: { request_id: requestId } },
        { status: 429 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validation = toggleCheckinSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: { message: 'Invalid request body', code: 'VALIDATION_ERROR' },
          meta: { request_id: requestId, details: validation.error.issues },
        },
        { status: 400 }
      );
    }

    const { habit_id, date } = validation.data;

    // Verify user owns the habit
    const { data: habit } = await supabase
      .from('habits')
      .select('id')
      .eq('id', habit_id)
      .eq('user_id', user.id)
      .single();

    if (!habit) {
      return NextResponse.json(
        { error: { message: 'Habit not found', code: 'NOT_FOUND' }, meta: { request_id: requestId } },
        { status: 404 }
      );
    }

    // Validate date range (±7 days from today)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    const diffDays = Math.abs((checkDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays > 7) {
      return NextResponse.json(
        {
          error: { message: 'Date must be within ±7 days from today', code: 'INVALID_DATE_RANGE' },
          meta: { request_id: requestId },
        },
        { status: 400 }
      );
    }

    // Check if check-in exists
    const { data: existing } = await supabase
      .from('checkins')
      .select('id')
      .eq('user_id', user.id)
      .eq('habit_id', habit_id)
      .eq('date', date)
      .single();

    if (existing) {
      // Delete existing check-in (toggle off)
      const { error } = await supabase
        .from('checkins')
        .delete()
        .eq('id', existing.id);

      if (error) {
        logger.error('Failed to delete checkin', {
          request_id: requestId,
          user_id: user.id,
          habit_id,
          date,
          error: error.message,
        });
        return NextResponse.json(
          { error: { message: 'Failed to delete checkin', code: 'DB_ERROR' }, meta: { request_id: requestId } },
          { status: 500 }
        );
      }

      const latency = Date.now() - startTime;
      logger.info('Deleted checkin', {
        request_id: requestId,
        user_id: user.id,
        habit_id,
        date,
        latency,
      });

      return NextResponse.json({
        data: { checked: false, date },
        meta: { request_id: requestId },
      });
    } else {
      // Create new check-in (toggle on)
      const { data: checkin, error } = await supabase
        .from('checkins')
        .insert({
          user_id: user.id,
          habit_id,
          date,
        })
        .select()
        .single();

      if (error) {
        logger.error('Failed to create checkin', {
          request_id: requestId,
          user_id: user.id,
          habit_id,
          date,
          error: error.message,
        });
        return NextResponse.json(
          { error: { message: 'Failed to create checkin', code: 'DB_ERROR' }, meta: { request_id: requestId } },
          { status: 500 }
        );
      }

      const latency = Date.now() - startTime;
      logger.info('Created checkin', {
        request_id: requestId,
        user_id: user.id,
        habit_id,
        date,
        latency,
      });

      return NextResponse.json({
        data: { checked: true, date, checkin },
        meta: { request_id: requestId },
      });
    }
  } catch (err) {
    const latency = Date.now() - startTime;
    logger.error('Unexpected error in POST /api/checkins/toggle', {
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
