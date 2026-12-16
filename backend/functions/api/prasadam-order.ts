import { z } from 'zod';
import { getAuthenticatedUser } from '../lib/auth';
import { jsonResponse, type Env } from '../lib/types';

const CreateDeliveryOrderSchema = z
  .object({
    branchSlug: z.string().trim().min(2).max(80),
    prasadamBox: z.enum([
      'Nitya Bhoga Mahaprasadam Pack',
      'Family Feast Mahaprasadam Box',
      'Festival Laddu & Sweet Prasadam',
      'Sri Dham Dry Mahaprasadam Parcel',
    ]),
    quantity: z.number().int().min(1).max(20),
    devoteeName: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(7).max(20),
    email: z.string().trim().email().max(160).optional().or(z.literal('')),
    deliveryAddress: z.string().trim().min(8).max(300),
    city: z.string().trim().min(2).max(80),
    pincode: z.string().trim().regex(/^[0-9]{6}$/, 'Enter a valid 6-digit PIN code'),
  })
  .strict();

const UpdateDeliveryStatusSchema = z
  .object({
    orderCode: z.string().trim().min(5).max(30),
    status: z.enum([
      'RECEIVED',
      'OFFERED_AT_ALTAR',
      'PACKED',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
    ]),
    courierNote: z.string().trim().max(200).optional().or(z.literal('')),
  })
  .strict();

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  const code = (url.searchParams.get('code') || '').trim().toUpperCase();

  if (!code) {
    return jsonResponse({ error: 'Please enter an order tracking code (e.g. MHP-2026-XXXX).' }, 400);
  }

  if (env.DB) {
    const order = await env.DB.prepare(
      `SELECT order_code, branch_slug, prasadam_box, quantity, devotee_name,
              city, pincode, status, courier_note, created_at, updated_at
       FROM prasadam_orders WHERE order_code = ?`
    )
      .bind(code)
      .first<{
        order_code: string;
        branch_slug: string;
        prasadam_box: string;
        quantity: number;
        devotee_name: string;
        city: string;
        pincode: string;
        status: string;
        courier_note: string | null;
        created_at: string;
        updated_at: string;
      }>();

    if (!order) {
      return jsonResponse({ error: `No Mahaprasadam order found for code ${code}.` }, 404);
    }

    return jsonResponse({
      ok: true,
      order: {
        orderCode: order.order_code,
        branchSlug: order.branch_slug,
        prasadamBox: order.prasadam_box,
        quantity: order.quantity,
        devoteeName: order.devotee_name,
        city: order.city,
        pincode: order.pincode,
        status: order.status,
        courierNote: order.courier_note,
        createdAt: order.created_at,
        updatedAt: order.updated_at,
      },
    });
  }

  return jsonResponse({ error: 'Order database not connected.' }, 503);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const parsed = CreateDeliveryOrderSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse(
      {
        error: 'Please check your delivery details and 6-digit PIN code.',
        details: parsed.error.flatten().fieldErrors,
      },
      400
    );
  }

  const data = parsed.data;
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomUUID().replace(/-/g, '').slice(0, 4).toUpperCase();
  const orderCode = `MHP-${year}-${suffix}`;

  if (env.DB) {
    await env.DB.prepare(
      `INSERT INTO prasadam_orders (
        order_code, branch_slug, prasadam_box, quantity, devotee_name,
        phone, email, delivery_address, city, pincode, status, courier_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'RECEIVED', 'Scheduled for morning Raj Bhoga altar offering')`
    )
      .bind(
        orderCode,
        data.branchSlug,
        data.prasadamBox,
        data.quantity,
        data.devoteeName,
        data.phone,
        data.email || null,
        data.deliveryAddress,
        data.city,
        data.pincode
      )
      .run();
  }

  return jsonResponse({
    ok: true,
    order: {
      orderCode,
      branchSlug: data.branchSlug,
      prasadamBox: data.prasadamBox,
      quantity: data.quantity,
      devoteeName: data.devoteeName,
      city: data.city,
      pincode: data.pincode,
      status: 'RECEIVED',
      courierNote: 'Scheduled for morning Raj Bhoga altar offering',
      createdAt: new Date().toISOString(),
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

  const parsed = UpdateDeliveryStatusSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ error: 'Invalid status update payload' }, 400);
  }

  const { orderCode, status, courierNote } = parsed.data;

  if (env.DB) {
    const res = await env.DB.prepare(
      `UPDATE prasadam_orders
       SET status = ?,
           courier_note = COALESCE(NULLIF(?, ''), courier_note),
           updated_at = datetime('now')
       WHERE order_code = ?`
    )
      .bind(status, courierNote || '', orderCode.toUpperCase())
      .run();

    if ((res.meta?.changes ?? 0) === 0) {
      return jsonResponse({ error: `Order ${orderCode} not found.` }, 404);
    }
  }

  return jsonResponse({ ok: true, orderCode: orderCode.toUpperCase(), status });
};
