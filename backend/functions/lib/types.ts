export interface Env {
  DB?: D1Database;
  SANGHA_KV?: KVNamespace;
  ENVIRONMENT?: string;
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  RAZORPAY_WEBHOOK_SECRET?: string;
  TURNSTILE_SECRET_KEY?: string;
  FCRA_ACTIVE?: string;
  AUTH_SESSION_SECRET?: string;
  ADMIN_EMAIL?: string;
  ADMIN_INITIAL_PASSWORD?: string;
  ADMIN_API_KEY?: string;
  GITHUB_OAUTH_CLIENT_ID?: string;
  GITHUB_OAUTH_CLIENT_SECRET?: string;
  WEB3FORMS_ACCESS_KEY?: string;
  TRUST_EMAIL_INFO?: string;
  TRUST_EMAIL_SEVA?: string;
  TRUST_WIRE_BANK_NAME?: string;
  TRUST_WIRE_ACCOUNT_NAME?: string;
  TRUST_WIRE_IFSC?: string;
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}
