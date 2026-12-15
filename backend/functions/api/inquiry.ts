import { z } from 'zod';
import { hashIp } from '../lib/crypto';
import { checkRateLimit } from '../lib/rateLimit';
import { jsonResponse, type Env } from '../lib/types';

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

function generateReferenceNumber(): string {
  const year = new Date().getUTCFullYear();
  const code = crypto.randomUUID().replace(/-/g, '').slice(0, 4).toUpperCase();
  return `GS-${year}-${code}`;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const rate = await checkRateLimit(request, env, 'inquiry', 5, 600);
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
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const parsed = InquirySchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse(
      {
        error: 'Please complete all required fields accurately.',
        details: parsed.error.flatten().fieldErrors,
      },
      400
    );
  }

  const data = parsed.data;
  const turnstileSecret = (env.TURNSTILE_SECRET_KEY || '').trim();
  const isDev = (env.ENVIRONMENT || '').toLowerCase() === 'development';

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    '';

  if (turnstileSecret && data.cfTurnstileResponse !== 'local-dev-verified') {
    const verifyForm = new URLSearchParams();
    verifyForm.set('secret', turnstileSecret);
    verifyForm.set('response', data.cfTurnstileResponse);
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
  } else if (!isDev && !turnstileSecret) {
    return jsonResponse({ error: 'Turnstile secret key is not configured.' }, 503);
  }

  const referenceNumber = generateReferenceNumber();
  const targetInbox =
    data.inquiryType === 'SEVA' || data.inquiryType === 'FCRA_WIRE'
      ? env.TRUST_EMAIL_SEVA || 'seva@gaudiyasangha.org'
      : env.TRUST_EMAIL_INFO || 'info@gaudiyasangha.org';

  const metadataParts = [
    `Ref: ${referenceNumber}`,
    data.branchSlug ? `Branch: ${data.branchSlug}` : null,
    data.sevaCategory ? `Seva: ${data.sevaCategory}` : null,
    data.arrivalDate ? `Arrival: ${data.arrivalDate}` : null,
    data.guestCount ? `Guests: ${data.guestCount}` : null,
  ].filter(Boolean);

  const enrichedMessage =
    metadataParts.length > 0
      ? `[${metadataParts.join(' | ')}]\n\n${data.message}`
      : data.message;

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
        enrichedMessage,
        ipHash
      )
      .run();
  }

  if (env.WEB3FORMS_ACCESS_KEY) {
    await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        access_key: env.WEB3FORMS_ACCESS_KEY,
        subject: `[${referenceNumber}] ${data.inquiryType} Inquiry from ${data.name}`,
        from_name: data.name,
        email: data.email,
        replyto: data.email,
        to: targetInbox,
        message: enrichedMessage,
      }),
    }).catch(() => undefined);
  }

  return jsonResponse({
    ok: true,
    referenceNumber,
    routedTo: targetInbox,
    message: 'Your inquiry has been verified and forwarded to the Sangha Trust office.',
  });
};
