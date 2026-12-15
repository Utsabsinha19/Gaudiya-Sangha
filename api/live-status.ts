export default function handler(_req: unknown, res: {
  setHeader: (k: string, v: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}) {
  const now = new Date();
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const istMinutesOfDay = (utcMinutes + 330) % 1440;

  const istDate = new Date(now.getTime() + 330 * 60 * 1000);
  const hours24 = istDate.getUTCHours();
  const mins = istDate.getUTCMinutes().toString().padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;

  res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60');
  res.status(200).json({
    serverUtc: now.toISOString(),
    istTimeFormatted: `${hours12}:${mins} ${period} IST`,
    istMinutesOfDay,
    fcraActive: process.env.FCRA_ACTIVE === 'true',
    branchOverrides: {},
    festivalBanner: null,
    wireDetails: {
      bankName: process.env.TRUST_WIRE_BANK_NAME || 'State Bank of India (Mayapur Branch)',
      accountName: process.env.TRUST_WIRE_ACCOUNT_NAME || 'International Gaudiya Sangha',
      ifsc: process.env.TRUST_WIRE_IFSC || 'SBIN0000000',
      inquiryEmail: process.env.TRUST_EMAIL_SEVA || 'seva@gaudiyasangha.org',
    },
  });
}
