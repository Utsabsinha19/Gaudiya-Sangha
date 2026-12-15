import { resolveTenant } from '../lib/tenant';
import { jsonResponse, type Env } from '../lib/types';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const now = new Date();
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const istMinutesOfDay = (utcMinutes + 330) % 1440;

  const istDate = new Date(now.getTime() + 330 * 60 * 1000);
  const hours24 = istDate.getUTCHours();
  const mins = istDate.getUTCMinutes().toString().padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const istTimeFormatted = `${hours12}:${mins} ${period} IST`;

  const tenant = await resolveTenant(request, env);

  let festivalBanner: { active: boolean; title: string; subtitle: string } | null = null;
  if (env.SANGHA_KV) {
    try {
      const rawBanner = await env.SANGHA_KV.get(`festival_banner:${tenant.slug}`);
      const fallbackBanner = rawBanner || (await env.SANGHA_KV.get('festival_banner'));
      if (fallbackBanner) {
        festivalBanner = JSON.parse(fallbackBanner);
      }
    } catch {
      festivalBanner = null;
    }
  }

  let branchOverrides: Record<
    string,
    { phone?: string | null; contactPerson?: string | null; festivalNotice?: string | null }
  > = {};
  if (env.DB) {
    try {
      const overrides = await env.DB.prepare(
        'SELECT branch_slug, phone, contact_person, festival_notice FROM branch_overrides'
      ).all<{
        branch_slug: string;
        phone: string | null;
        contact_person: string | null;
        festival_notice: string | null;
      }>();
      for (const row of overrides.results ?? []) {
        branchOverrides[row.branch_slug] = {
          phone: row.phone,
          contactPerson: row.contact_person,
          festivalNotice: row.festival_notice,
        };
      }
    } catch {
      branchOverrides = {};
    }
  }

  return jsonResponse(
    {
      serverUtc: now.toISOString(),
      istTimeFormatted,
      istMinutesOfDay,
      fcraActive: tenant.fcraActive,
      branchOverrides,
      tenant: {
        id: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        trustRegNumber: tenant.trustRegNumber,
        urn80g: tenant.urn80g,
      },
      festivalBanner,
      wireDetails: {
        bankName: env.TRUST_WIRE_BANK_NAME || 'State Bank of India (Mayapur Branch)',
        accountName: env.TRUST_WIRE_ACCOUNT_NAME || tenant.name,
        ifsc: env.TRUST_WIRE_IFSC || 'SBIN0000000',
        inquiryEmail: env.TRUST_EMAIL_SEVA || 'seva@gaudiyasangha.org',
      },
    },
    200,
    {
      'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=60',
    }
  );
};
