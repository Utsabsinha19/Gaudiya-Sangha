import { getAuthenticatedUser } from '../../lib/auth';
import { jsonResponse, type Env } from '../../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const user = await getAuthenticatedUser(request, env);
  if (!user) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  if (!env.DB) {
    return jsonResponse({
      user,
      stats: { totalCapturedInr: 0, totalDonations: 0, totalInquiries: 0 },
      recentDonations: [],
      recentInquiries: [],
      auditLogs: [],
    });
  }

  const statsRow = await env.DB.prepare(
    `SELECT
       COALESCE(SUM(CASE WHEN status IN ('VERIFIED_CALLBACK', 'CAPTURED') THEN amount_inr ELSE 0 END), 0) AS total_inr,
       COUNT(*) AS total_count
     FROM donations`
  ).first<{ total_inr: number; total_count: number }>();

  const inquiriesCount = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM inquiries').first<{
    cnt: number;
  }>();

  const donations = await env.DB.prepare(
    `SELECT id, razorpay_order_id, seva_category, donor_type, amount_inr, donor_name, status, receipt_number, created_at
     FROM donations
     ORDER BY id DESC
     LIMIT 15`
  ).all();

  const inquiries = await env.DB.prepare(
    `SELECT id, inquiry_type, name, email, branch_slug, message, created_at
     FROM inquiries
     ORDER BY id DESC
     LIMIT 15`
  ).all();

  let auditResults: unknown[] = [];
  try {
    const audits = await env.DB.prepare(
      `SELECT id, actor_email, actor_role, action, target_resource, created_at
       FROM audit_logs
       ORDER BY id DESC
       LIMIT 15`
    ).all();
    auditResults = audits.results ?? [];
  } catch {
    auditResults = [];
  }

  return jsonResponse({
    user,
    stats: {
      totalCapturedInr: statsRow?.total_inr ?? 0,
      totalDonations: statsRow?.total_count ?? 0,
      totalInquiries: inquiriesCount?.cnt ?? 0,
    },
    recentDonations: donations.results ?? [],
    recentInquiries: inquiries.results ?? [],
    auditLogs: auditResults,
  });
};
