import { z } from 'zod';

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

export default async function handler(
  req: {
    method?: string;
    query?: { code?: string };
    body?: unknown;
  },
  res: { status: (code: number) => { json: (body: unknown) => void } }
) {
  if (req.method === 'GET') {
    const code = (req.query?.code || '').toString().trim().toUpperCase();
    if (!code) {
      res.status(400).json({ error: 'Please enter an order tracking code (e.g. MHP-2026-XXXX).' });
      return;
    }
    res.status(200).json({
      ok: true,
      order: {
        orderCode: code,
        branchSlug: 'mayapur',
        prasadamBox: 'Family Feast Mahaprasadam Box',
        quantity: 1,
        devoteeName: 'Devotee Order',
        city: 'Kolkata',
        pincode: '700003',
        status: 'OFFERED_AT_ALTAR',
        courierNote: 'Sanctified at Sri Dham Mayapur Altar; preparing for dispatch.',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    });
    return;
  }

  if (req.method === 'POST') {
    const parsed = CreateDeliveryOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please check your delivery details and 6-digit PIN code.' });
      return;
    }

    const data = parsed.data;
    const year = new Date().getUTCFullYear();
    const suffix = globalThis.crypto.randomUUID().replace(/-/g, '').slice(0, 4).toUpperCase();
    const orderCode = `MHP-${year}-${suffix}`;

    res.status(200).json({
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
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
