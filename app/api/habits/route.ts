import { createClient } from '@/app/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { logger, generateRequestId } from '@/app/lib/utils/logger';
import { rateLimit, RATE_LIMITS } from '@/app/lib/utils/rate-limit';
import { z } from 'zod';

const createHabitSchema = z.object({
  title: z.string().min(1).max(100),
  frequency: z.string().regex(/^(daily|weekly:\d+)$/),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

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
    const rateLimitResult = rateLimit(`user:${user.id}:habits-read`, RATE_LIMITS.API_DEFAULT);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: { message: 'Too many requests', code: 'RATE_LIMIT_EXCEEDED' }, meta: { request_id: requestId } },
        { status: 429 }
      );
    }

    const { data: habits, error } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', user.id)
      .eq('archived', false)
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Failed to fetch habits', {
        request_id: requestId,
        user_id: user.id,
        error: error.message,
      });
      return NextResponse.json(
        { error: { message: 'Failed to fetch habits', code: 'DB_ERROR' }, meta: { request_id: requestId } },
        { status: 500 }
      );
    }

    const latency = Date.now() - startTime;
    logger.info('Fetched habits', {
      request_id: requestId,
      user_id: user.id,
      count: habits?.length || 0,
      latency,
    });

    return NextResponse.json({ data: habits, meta: { request_id: requestId } });
  } catch (err) {
    const latency = Date.now() - startTime;
    logger.error('Unexpected error in GET /api/habits', {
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
    const rateLimitResult = rateLimit(`user:${user.id}:habits-write`, RATE_LIMITS.API_WRITE);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: { message: 'Too many requests', code: 'RATE_LIMIT_EXCEEDED' }, meta: { request_id: requestId } },
        { status: 429 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validation = createHabitSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: { message: 'Invalid request body', code: 'VALIDATION_ERROR' },
          meta: { request_id: requestId, details: validation.error.issues },
        },
        { status: 400 }
      );
    }

    // Check free tier limit (3 habits)
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('status')
      .eq('user_id', user.id)
      .single();

    const isPro = subscription?.status === 'active';
    const freeTierLimit = parseInt(process.env.FREE_TIER_HABIT_LIMIT || '3', 10);

    if (!isPro) {
      const { count } = await supabase
        .from('habits')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('archived', false);

      if (count !== null && count >= freeTierLimit) {
        logger.warn('Free tier limit exceeded', {
          request_id: requestId,
          user_id: user.id,
          current_count: count,
          limit: freeTierLimit,
        });
        return NextResponse.json(
          {
            error: {
              message: `Free tier limit (${freeTierLimit} habits) exceeded. Upgrade to Pro for unlimited habits.`,
              code: 'FREE_TIER_LIMIT_EXCEEDED',
            },
            meta: { request_id: requestId },
          },
          { status: 403 }
        );
      }
    }

    // Create habit
    const { data: habit, error } = await supabase
      .from('habits')
      .insert({
        user_id: user.id,
        title: validation.data.title,
        frequency: validation.data.frequency,
        start_date: validation.data.start_date,
      })
      .select()
      .single();

    if (error) {
      logger.error('Failed to create habit', {
        request_id: requestId,
        user_id: user.id,
        error: error.message,
      });
      return NextResponse.json(
        { error: { message: 'Failed to create habit', code: 'DB_ERROR' }, meta: { request_id: requestId } },
        { status: 500 }
      );
    }

    const latency = Date.now() - startTime;
    logger.info('Created habit', {
      request_id: requestId,
      user_id: user.id,
      habit_id: habit.id,
      latency,
    });

    return NextResponse.json({ data: habit, meta: { request_id: requestId } }, { status: 201 });
  } catch (err) {
    const latency = Date.now() - startTime;
    logger.error('Unexpected error in POST /api/habits', {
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
