import { createClient } from '@/app/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { logger, generateRequestId } from '@/app/lib/utils/logger';
import { rateLimit, RATE_LIMITS } from '@/app/lib/utils/rate-limit';
import { z } from 'zod';

const updateHabitSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  frequency: z.string().regex(/^(daily|weekly:\d+)$/).optional(),
  archived: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const requestId = generateRequestId();
  const startTime = Date.now();
  const { id } = await params;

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
    const validation = updateHabitSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: { message: 'Invalid request body', code: 'VALIDATION_ERROR' },
          meta: { request_id: requestId, details: validation.error.issues },
        },
        { status: 400 }
      );
    }

    // Update habit (RLS will ensure user owns the habit)
    const { data: habit, error } = await supabase
      .from('habits')
      .update(validation.data)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { error: { message: 'Habit not found', code: 'NOT_FOUND' }, meta: { request_id: requestId } },
          { status: 404 }
        );
      }
      logger.error('Failed to update habit', {
        request_id: requestId,
        user_id: user.id,
        habit_id: id,
        error: error.message,
      });
      return NextResponse.json(
        { error: { message: 'Failed to update habit', code: 'DB_ERROR' }, meta: { request_id: requestId } },
        { status: 500 }
      );
    }

    const latency = Date.now() - startTime;
    logger.info('Updated habit', {
      request_id: requestId,
      user_id: user.id,
      habit_id: id,
      latency,
    });

    return NextResponse.json({ data: habit, meta: { request_id: requestId } });
  } catch (err) {
    const latency = Date.now() - startTime;
    logger.error('Unexpected error in PATCH /api/habits/[id]', {
      request_id: requestId,
      habit_id: id,
      error: err instanceof Error ? err.message : 'Unknown error',
      latency,
    });
    return NextResponse.json(
      { error: { message: 'Internal server error', code: 'INTERNAL_ERROR' }, meta: { request_id: requestId } },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const requestId = generateRequestId();
  const startTime = Date.now();
  const { id } = await params;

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

    // Delete habit (cascade will delete associated check-ins)
    const { error } = await supabase
      .from('habits')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      logger.error('Failed to delete habit', {
        request_id: requestId,
        user_id: user.id,
        habit_id: id,
        error: error.message,
      });
      return NextResponse.json(
        { error: { message: 'Failed to delete habit', code: 'DB_ERROR' }, meta: { request_id: requestId } },
        { status: 500 }
      );
    }

    const latency = Date.now() - startTime;
    logger.info('Deleted habit', {
      request_id: requestId,
      user_id: user.id,
      habit_id: id,
      latency,
    });

    return NextResponse.json({ data: { success: true }, meta: { request_id: requestId } });
  } catch (err) {
    const latency = Date.now() - startTime;
    logger.error('Unexpected error in DELETE /api/habits/[id]', {
      request_id: requestId,
      habit_id: id,
      error: err instanceof Error ? err.message : 'Unknown error',
      latency,
    });
    return NextResponse.json(
      { error: { message: 'Internal server error', code: 'INTERNAL_ERROR' }, meta: { request_id: requestId } },
      { status: 500 }
    );
  }
}
