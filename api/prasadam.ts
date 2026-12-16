import { z } from 'zod';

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

export default async function handler(
  req: {
    method?: string;
    query?: { branch?: string };
    body?: unknown;
  },
  res: { status: (code: number) => { json: (body: unknown) => void } }
) {
  if (req.method === 'GET') {
    const branchSlug = (req.query?.branch || 'mayapur').toString().trim().toLowerCase();
    res.status(200).json({
      branchSlug,
      nowServingBatch: 'Batch A • 12:30 PM (Raj Bhoga)',
      nowServingRange: 'Tokens 101 – 140',
      estimatedWaitMins: 10,
      platesServedToday: 420,
      waitingCount: 18,
    });
    return;
  }

  if (req.method === 'POST') {
    const parsed = CreateTokenSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter valid Prasadam pass details.' });
      return;
    }

    const data = parsed.data;
    const seq = Math.floor(141 + Math.random() * 800);
    const prefix = data.isPrioritySenior ? 'SNR' : 'PRM';
    const tokenNumber = `${prefix}-${seq}`;

    res.status(200).json({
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
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
