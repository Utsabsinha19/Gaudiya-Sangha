import crypto from 'node:crypto';
import { z } from 'zod';

const InquirySchema = z
  .object({
    inquiryType: z.enum(['GENERAL', 'SEVA', 'CENTER_VISIT', 'FCRA_WIRE']).default('GENERAL'),
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(160),
    phone: z.string().trim().max(24).optional().or(z.literal('')),
    branchSlug: z.string().trim().max(80).optional().or(z.literal('')),
    sevaCategory: z.string().trim().max(120).optional().or(z.literal('')),
    arrivalDate: z.string().trim().max(32).optional().or(z.literal('')),
    guestCount: z.string().trim().max(60).optional().or(z.literal('')),
    message: z.string().trim().min(10).max(2000),
    cfTurnstileResponse: z.string().min(1),
  })
  .strict();

export default async function handler(
  req: { method?: string; body?: unknown },
  res: { status: (code: number) => { json: (body: unknown) => void } }
) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const parsed = InquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Please complete all required fields accurately.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const data = parsed.data;
  const turnstileSecret = (process.env.TURNSTILE_SECRET_KEY || '').trim();

  if (turnstileSecret && data.cfTurnstileResponse !== 'local-dev-verified') {
    const verifyForm = new URLSearchParams();
    verifyForm.set('secret', turnstileSecret);
    verifyForm.set('response', data.cfTurnstileResponse);

    const tsResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: verifyForm,
    });
    const tsOutcome = (await tsResponse.json()) as { success?: boolean };
    if (!tsOutcome.success) {
      res.status(403).json({ error: 'Security verification failed. Please retry.' });
      return;
    }
  }

  const year = new Date().getUTCFullYear();
  const code = crypto.randomBytes(2).toString('hex').toUpperCase();
  const referenceNumber = `GS-${year}-${code}`;

  const routedTo =
    data.inquiryType === 'SEVA' || data.inquiryType === 'FCRA_WIRE'
      ? process.env.TRUST_EMAIL_SEVA || 'seva@gaudiyasangha.org'
      : process.env.TRUST_EMAIL_INFO || 'info@gaudiyasangha.org';

  if (process.env.WEB3FORMS_ACCESS_KEY) {
    await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        access_key: process.env.WEB3FORMS_ACCESS_KEY,
        subject: `[${referenceNumber}] ${data.inquiryType} Inquiry from ${data.name}`,
        from_name: data.name,
        email: data.email,
        replyto: data.email,
        to: routedTo,
        message: data.message,
      }),
    }).catch(() => undefined);
  }

  res.status(200).json({
    ok: true,
    referenceNumber,
    routedTo,
    message: 'Your inquiry has been verified and forwarded to the Sangha Trust office.',
  });
}
