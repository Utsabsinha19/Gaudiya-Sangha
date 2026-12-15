import { z } from 'zod';
import { hashIp } from '../lib/crypto';
import { checkRateLimit } from '../lib/rateLimit';
import { jsonResponse, type Env } from '../lib/types';

const ContactSchema = z
  .object({
    inquiryType: z.enum(['GENERAL', 'SEVA', 'FCRA_WIRE', 'CENTER_VISIT']).default('GENERAL'),
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(160),
    phone: z.string().trim().max(24).optional().or(z.literal('')),
    branchSlug: z.string().trim().max(80).optional().or(z.literal('')),
    message: z.string().trim().min(10).max(2000),
    turnstileToken: z.string().min(1),
  })
  .strict();

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const rate = await checkRateLimit(request, env, 'contact', 3, 600);
  if (!rate.allowed) {
    return jsonResponse(
      { error: 'Too many inquiries submitted. Please wait 10 minutes before trying again.' },
      429,
      { 'Retry-After': String(rate.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body' }, 400);
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse(
      { error: 'Please complete all required fields accurately.', details: parsed.error.flatten().fieldErrors },
      400
    );
  }

  const data = parsed.data;
  const turnstileSecret = env.TURNSTILE_SECRET_KEY;

  if (!turnstileSecret) {
    return jsonResponse({ error: 'Bot verification secret is not configured.' }, 503);
  }

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    '';

  const verifyForm = new URLSearchParams();
  verifyForm.set('secret', turnstileSecret);
  verifyForm.set('response', data.turnstileToken);
  if (clientIp) verifyForm.set('remoteip', clientIp);

  const tsResponse = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: verifyForm,
  });

  const tsOutcome = (await tsResponse.json()) as { success?: boolean };
  if (!tsOutcome.success) {
    return jsonResponse(
      { error: 'Security verification failed. Please refresh and try again.' },
      403
    );
  }

  const ipHash = clientIp ? await hashIp(clientIp) : null;

  if (env.DB) {
    await env.DB.prepare(
      `INSERT INTO inquiries (inquiry_type, name, email, phone, branch_slug, message, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        data.inquiryType,
        data.name,
        data.email,
        data.phone || null,
        data.branchSlug || null,
        data.message,
        ipHash
      )
      .run();
  }

  // Optional forwarding via Web3Forms if configured
  if (env.WEB3FORMS_ACCESS_KEY) {
    await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        access_key: env.WEB3FORMS_ACCESS_KEY,
        subject: `[Gaudiya Sangha ${data.inquiryType}] Inquiry from ${data.name}`,
        from_name: data.name,
        email: data.email,
        message: data.message,
      }),
    }).catch(() => undefined);
  }

  const targetInbox =
    data.inquiryType === 'SEVA' || data.inquiryType === 'FCRA_WIRE'
      ? env.TRUST_EMAIL_SEVA || 'seva@gaudiyasangha.org'
      : env.TRUST_EMAIL_INFO || 'info@gaudiyasangha.org';

  return jsonResponse({
    ok: true,
    routedTo: targetInbox,
    message: 'Your inquiry has been verified and forwarded to the Sangha Trust office.',
  });
};
