import { getAuthenticatedUser } from '../../lib/auth';
import { recordAuditLog } from '../../lib/tenant';
import { jsonResponse, type Env } from '../../lib/types';

function csvEscape(val: string | number | null | undefined): string {
  const str = val == null ? '' : String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const user = await getAuthenticatedUser(request, env);
  if (!user) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  const header = [
    'Receipt_Number',
    'Order_ID',
    'Payment_ID',
    'Donor_Name',
    'Donor_Email',
    'Donor_PAN',
    'Seva_Category',
    'Amount_INR',
    'Status',
    'Created_At_UTC',
  ].join(',');

  let rows: Array<Record<string, string | number | null>> = [];
  if (env.DB) {
    const res = await env.DB.prepare(
      `SELECT receipt_number, razorpay_order_id, razorpay_payment_id, donor_name,
              donor_email, donor_pan, seva_category, amount_inr, status, created_at
       FROM donations
       WHERE status IN ('VERIFIED_CALLBACK', 'CAPTURED')
       ORDER BY id DESC`
    ).all<Record<string, string | number | null>>();
    rows = res.results ?? [];
  }

  const lines = rows.map((r) =>
    [
      csvEscape(r.receipt_number),
      csvEscape(r.razorpay_order_id),
      csvEscape(r.razorpay_payment_id),
      csvEscape(r.donor_name),
      csvEscape(r.donor_email),
      csvEscape(r.donor_pan),
      csvEscape(r.seva_category),
      csvEscape(r.amount_inr),
      csvEscape(r.status),
      csvEscape(r.created_at),
    ].join(',')
  );

  await recordAuditLog(env, {
    actorEmail: user.email,
    actorRole: user.role,
    action: 'EXPORT_FORM_10BD',
    targetResource: 'donations',
    details: { rowCount: rows.length },
  });

  const csvBody = [header, ...lines].join('\r\n');
  return new Response(csvBody, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="gaudiya-sangha-form-10bd-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
};
