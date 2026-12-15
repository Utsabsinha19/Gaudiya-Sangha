import { generateReceiptNumber, verifyHmacSha256 } from '../../lib/crypto';
import { jsonResponse, type Env } from '../../lib/types';

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        status?: string;
      };
    };
  };
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const webhookSecret = env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return jsonResponse({ error: 'Webhook secret not configured' }, 503);
  }

  const signature = request.headers.get('X-Razorpay-Signature') || '';
  const eventId = request.headers.get('x-razorpay-event-id') || '';
  const rawBody = await request.text();

  const valid = await verifyHmacSha256(webhookSecret, rawBody, signature);
  if (!valid) {
    return jsonResponse({ error: 'Invalid webhook signature' }, 401);
  }

  let eventData: RazorpayWebhookPayload;
  try {
    eventData = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return jsonResponse({ error: 'Malformed webhook JSON' }, 400);
  }

  const eventType = eventData.event || 'unknown';
  const paymentEntity = eventData.payload?.payment?.entity;
  const orderId = paymentEntity?.order_id || '';
  const paymentId = paymentEntity?.id || '';
  const dedupId = eventId || `${eventType}:${paymentId}:${orderId}`;

  if (env.DB) {
    // Atomic deduplication: only the first delivery inserts a row
    const insertResult = await env.DB.prepare(
      `INSERT OR IGNORE INTO webhook_events (
        event_id, event_type, razorpay_order_id, razorpay_payment_id, payload_json
      ) VALUES (?, ?, ?, ?, ?)`
    )
      .bind(dedupId, eventType, orderId, paymentId, rawBody)
      .run();

    const inserted = (insertResult.meta?.changes ?? 0) > 0;
    if (!inserted) {
      return jsonResponse({ ok: true, deduplicated: true });
    }

    if (eventType === 'payment.captured' && orderId) {
      const receiptNumber = generateReceiptNumber(orderId);
      await env.DB.prepare(
        `UPDATE donations
         SET razorpay_payment_id = ?,
             status = 'CAPTURED',
             receipt_number = COALESCE(receipt_number, ?),
             updated_at = datetime('now')
         WHERE razorpay_order_id = ?`
      )
        .bind(paymentId, receiptNumber, orderId)
        .run();
    } else if (eventType === 'payment.failed' && orderId) {
      await env.DB.prepare(
        `UPDATE donations
         SET status = 'FAILED',
             updated_at = datetime('now')
         WHERE razorpay_order_id = ? AND status = 'CREATED'`
      )
        .bind(orderId)
        .run();
    }
  }

  return jsonResponse({ ok: true, deduplicated: false });
};
