import { getAuthenticatedUser } from '../../lib/auth';
import { jsonResponse, type Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const user = await getAuthenticatedUser(request, env);
  if (!user) {
    return jsonResponse({ authenticated: false, user: null }, 401);
  }
  return jsonResponse({ authenticated: true, user });
};
