import { z } from 'zod';
import { getAuthenticatedUser } from '../lib/auth';
import { jsonResponse, type Env } from '../lib/types';

const CreateTokenSchema = z
  .object({
    branchSlug: z.string().trim().min(2).max(80),
    batchTime: z.enum([
      '12:30 PM (Raj Bhoga)',
      '1:15 PM (Afternoon Batch)',
      '2:00 PM (Final Noon Batch)',
      '7:45 PM (Sandhya Prasadam)',
    ]),
    devoteeName: z.string().trim().min(2).max(100),
    guestCount: z.number().int().min(1).max(10),
    isPrioritySenior: z.boolean().default(false),
  })
  .strict();

const UpdateBoardSchema = z
  .object({
    branchSlug: z.string().trim().min(2).max(80),
    nowServingBatch: z.string().trim().min(2).max(80),
    nowServingRange: z.string().trim().min(2).max(60),
    estimatedWaitMins: z.number().int().min(0).max(180),
    platesServedToday: z.number().int().min(0).max(100000),
  })
  .strict();

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const branchSlug = (url.searchParams.get('branch') || 'mayapur').trim().toLowerCase();

  let board = {
    branchSlug,
    nowServingBatch: 'Batch A • 12:30 PM (Raj Bhoga)',
    nowServingRange: 'Tokens 101 – 140',
    estimatedWaitMins: 10,
    platesServedToday: 420,
  };
  let waitingCount = 18;

  if (env.DB) {
    const row = await env.DB.prepare(
      `SELECT branch_slug, now_serving_batch, now_serving_range, estimated_wait_mins, plates_served_today
       FROM prasadam_board_state WHERE branch_slug = ?`
    )
      .bind(branchSlug)
      .first<{
        branch_slug: string;
        now_serving_batch: string;
        now_serving_range: string;
        estimated_wait_mins: number;
        plates_served_today: number;
      }>();

    if (row) {
      board = {
        branchSlug: row.branch_slug,
        nowServingBatch: row.now_serving_batch,
        nowServingRange: row.now_serving_range,
        estimatedWaitMins: row.estimated_wait_mins,
        platesServedToday: row.plates_served_today,
      };
    }

    const cnt = await env.DB.prepare(
      `SELECT COUNT(*) AS cnt FROM prasadam_tokens WHERE branch_slug = ? AND status = 'WAITING'`
    )
      .bind(branchSlug)
      .first<{ cnt: number }>();

    if (cnt) {
      waitingCount = cnt.cnt + 12;
    }
  }

  return jsonResponse({ ...board, waitingCount });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const parsed = CreateTokenSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ error: 'Please enter valid Prasadam pass details.' }, 400);
  }

  const data = parsed.data;
  const seq = Math.floor(141 + Math.random() * 800);
  const prefix = data.isPrioritySenior ? 'SNR' : 'PRM';
  const tokenNumber = `${prefix}-${seq}`;

  if (env.DB) {
    await env.DB.prepare(
      `INSERT INTO prasadam_tokens (
        token_number, branch_slug, batch_time, devotee_name, guest_count, is_priority_senior
      ) VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(
        tokenNumber,
        data.branchSlug,
        data.batchTime,
        data.devoteeName,
        data.guestCount,
        data.isPrioritySenior ? 1 : 0
      )
      .run();
  }

  return jsonResponse({
    ok: true,
    pass: {
      tokenNumber,
      branchSlug: data.branchSlug,
      batchTime: data.batchTime,
      devoteeName: data.devoteeName,
      guestCount: data.guestCount,
      isPrioritySenior: data.isPrioritySenior,
      issuedAt: new Date().toISOString(),
    },
  });
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  const user = await getAuthenticatedUser(request, env);
  if (!user) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const parsed = UpdateBoardSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ error: 'Invalid queue board update payload' }, 400);
  }

  const data = parsed.data;
  if (env.DB) {
    await env.DB.prepare(
      `INSERT INTO prasadam_board_state (
        branch_slug, now_serving_batch, now_serving_range, estimated_wait_mins, plates_served_today, updated_at
      ) VALUES (?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(branch_slug) DO UPDATE SET
        now_serving_batch = excluded.now_serving_batch,
        now_serving_range = excluded.now_serving_range,
        estimated_wait_mins = excluded.estimated_wait_mins,
        plates_served_today = excluded.plates_served_today,
        updated_at = datetime('now')`
    )
      .bind(
        data.branchSlug,
        data.nowServingBatch,
        data.nowServingRange,
        data.estimatedWaitMins,
        data.platesServedToday
      )
      .run();
  }

  return jsonResponse({ ok: true, board: data });
};
