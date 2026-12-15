import { z } from 'zod';
import { checkRateLimit } from '../lib/rateLimit';
import { jsonResponse, type Env } from '../lib/types';

const CreateOrderSchema = z
  .object({
    idempotencyKey: z.string().uuid(),
    sevaCategory: z.enum([
      'Nitya Seva (Daily Deity Worship)',
      'Anna Daan (Prasadam Distribution)',
      'Temple Construction & Restoration',
      'General Corpus Fund',
    ]),
    donorType: z.enum(['INDIAN_INR', 'INTERNATIONAL_FCRA']),
    amountInr: z.number().int().min(100).max(1000000),
    donorName: z.string().trim().min(2).max(120),
    donorEmail: z.string().trim().email().max(160),
    donorPhone: z.string().trim().min(7).max(20).optional().or(z.literal('')),
    donorPan: z
      .string()
      .trim()
      .regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i, 'Invalid PAN format')
      .optional()
      .or(z.literal('')),
  })
  .strict();

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const rate = await checkRateLimit(request, env, 'orders', 5, 60);
  if (!rate.allowed) {
    return jsonResponse(
      { error: 'Too many order requests. Please wait a moment and retry safely.' },
      429,
      { 'Retry-After': String(rate.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request payload.' }, 400);
  }

  const parsed = CreateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      400
    );
  }

  const data = parsed.data;
  const fcraActive = (env.FCRA_ACTIVE || 'false').toLowerCase() === 'true';

  if (data.donorType === 'INTERNATIONAL_FCRA' && !fcraActive) {
    return jsonResponse(
      {
        error:
          'International FCRA card checkout is currently in Inquiry / Wire mode. Please use the Wire Inquiry form.',
        code: 'FCRA_INACTIVE',
      },
      403
    );
  }

  // 1. Idempotency check in D1
  if (env.DB) {
    const existing = await env.DB.prepare(
      'SELECT razorpay_order_id, amount_inr, seva_category, status FROM donations WHERE idempotency_key = ?'
    )
      .bind(data.idempotencyKey)
      .first<{
        razorpay_order_id: string;
        amount_inr: number;
        seva_category: string;
        status: string;
      }>();

    if (existing) {
      return jsonResponse({
        orderId: existing.razorpay_order_id,
        amountPaise: existing.amount_inr * 100,
        currency: 'INR',
        keyId: env.RAZORPAY_KEY_ID || '',
        idempotentReplay: true,
      });
    }
  }

  const keyId = env.RAZORPAY_KEY_ID;
  const keySecret = env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret || keySecret.includes('placeholder')) {
    return jsonResponse(
      {
        error:
          'Razorpay live/test credentials are not configured in Worker secrets (.dev.vars / Cloudflare Secrets).',
        code: 'GATEWAY_UNCONFIGURED',
      },
      503,
      { 'Retry-After': '30' }
    );
  }

  // 2. Call Razorpay Orders API
  const amountPaise = data.amountInr * 100;
  const authHeader = `Basic ${btoa(`${keyId}:${keySecret}`)}`;

  let rzpOrder: { id: string; amount: number; currency: string };
  try {
    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: `igs_${data.idempotencyKey.slice(0, 12)}`,
        notes: {
          seva_category: data.sevaCategory,
          donor_type: data.donorType,
          donor_name: data.donorName,
          donor_email: data.donorEmail,
        },
      }),
    });

    if (!rzpResponse.ok) {
      return jsonResponse(
        {
          error: 'Payment gateway is temporarily busy. Your form details are preserved; please retry safely.',
          code: 'UPSTREAM_RAZORPAY_ERROR',
        },
        503,
        { 'Retry-After': '10' }
      );
    }

    rzpOrder = (await rzpResponse.json()) as { id: string; amount: number; currency: string };
  } catch {
    return jsonResponse(
      {
        error: 'Unable to reach Razorpay Orders API. Please retry safely.',
        code: 'UPSTREAM_TIMEOUT',
      },
      503,
      { 'Retry-After': '10' }
    );
  }

  // 3. Persist pending order in D1
  if (env.DB) {
    await env.DB.prepare(
      `INSERT INTO donations (
        idempotency_key, razorpay_order_id, seva_category, donor_type,
        amount_inr, donor_name, donor_email, donor_phone, donor_pan, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'CREATED')`
    )
      .bind(
        data.idempotencyKey,
        rzpOrder.id,
        data.sevaCategory,
        data.donorType,
        data.amountInr,
        data.donorName,
        data.donorEmail,
        data.donorPhone || null,
        data.donorPan ? data.donorPan.toUpperCase() : null
      )
      .run();
  }

  return jsonResponse({
    orderId: rzpOrder.id,
    amountPaise: rzpOrder.amount,
    currency: rzpOrder.currency,
    keyId,
    idempotentReplay: false,
  });
};
