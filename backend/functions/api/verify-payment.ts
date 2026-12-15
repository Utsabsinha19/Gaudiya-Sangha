import { z } from 'zod';
import { generateReceiptNumber, verifyHmacSha256 } from '../lib/crypto';
import { jsonResponse, type Env } from '../lib/types';

const VerifyPaymentSchema = z
  .object({
    razorpay_order_id: z.string().min(5).max(80),
    razorpay_payment_id: z.string().min(5).max(80),
    razorpay_signature: z.string().min(16).max(256),
  })
  .strict();

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const parsed = VerifyPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ error: 'Invalid payment verification payload' }, 400);
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
  const keySecret = env.RAZORPAY_KEY_SECRET;

  if (!keySecret) {
    return jsonResponse({ error: 'Payment verification secret not configured' }, 503);
  }

  const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
  const isValid = await verifyHmacSha256(keySecret, payload, razorpay_signature);

  if (!isValid) {
    return jsonResponse(
      { error: 'Payment signature verification failed. No unauthorized receipt issued.' },
      400
    );
  }

  const receiptNumber = generateReceiptNumber(razorpay_order_id);

  if (env.DB) {
    await env.DB.prepare(
      `UPDATE donations
       SET razorpay_payment_id = ?,
           status = CASE WHEN status = 'CAPTURED' THEN 'CAPTURED' ELSE 'VERIFIED_CALLBACK' END,
           receipt_number = COALESCE(receipt_number, ?),
           updated_at = datetime('now')
       WHERE razorpay_order_id = ?`
    )
      .bind(razorpay_payment_id, receiptNumber, razorpay_order_id)
      .run();
  }

  return jsonResponse({
    verified: true,
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    receiptNumber,
    section80gEligible: true,
  });
};
