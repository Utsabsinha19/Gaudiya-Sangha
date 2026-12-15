import { buildClearSessionCookie, extractSessionIdFromCookieHeader } from '../../lib/auth';
import { jsonResponse, type Env } from '../../lib/types';

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const parsed = extractSessionIdFromCookieHeader(request.headers.get('Cookie'));
  if (parsed && env.DB) {
    await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(parsed.sessionId).run();
  }
  return jsonResponse(
    { ok: true },
    200,
    { 'Set-Cookie': buildClearSessionCookie() }
  );
};
