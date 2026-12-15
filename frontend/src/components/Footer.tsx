import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { GoldenLotusEmblem } from './Motifs';

type PolicyKey = 'refund' | 'privacy' | 'terms';

const POLICY_CONTENT: Record<PolicyKey, { title: string; body: string[] }> = {
  refund: {
    title: 'Donation & Refund Policy',
    body: [
      'All offerings made to International Gaudiya Sangha are voluntary charitable contributions towards Nitya Seva, Anna Daan, and Temple Preservation.',
      'Once a Seva offering is verified and an 80G tax-exemption receipt is generated, donations are generally non-refundable. In the event of an accidental duplicate transaction or technical debit without order confirmation, please email seva@gaudiyasangha.org within 7 working days with your Payment ID for reconciliation.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'International Gaudiya Sangha collects donor names, email addresses, phone numbers, and optional PAN details solely for issuing statutory Section 80G receipts, Form 10BD filings, and responding to pilgrimage inquiries.',
      'Payment card and UPI credentials are processed exclusively within Razorpay’s PCI-DSS Certified gateway and are never stored on Sangha servers. We never sell or share devotee information with third-party marketers.',
    ],
  },
  terms: {
    title: 'Terms of Seva',
    body: [
      'By submitting an online Seva offering or Ashram visit request, you confirm that the contribution comes from legitimate personal or institutional funds in compliance with applicable Indian Income Tax and FCRA regulations.',
      'Festival timings and Arati schedules follow IST (Asia/Kolkata) and may adjust slightly during special lunar observances.',
    ],
  },
};

export const Footer: React.FC = () => {
  const [activePolicy, setActivePolicy] = useState<PolicyKey | null>(null);

  useEffect(() => {
    if (!activePolicy) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePolicy(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePolicy]);

  return (
    <footer
      className="pt-14 pb-[calc(5.25rem+env(safe-area-inset-bottom))] sm:pb-12 border-t"
      style={{
        backgroundColor: 'var(--brand-indigo)',
        borderColor: 'var(--brand-gold-hairline)',
        color: 'var(--text-on-dark)',
      }}
    >
      <div className="sangha-container grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1">
          <div className="flex items-center gap-3">
            <GoldenLotusEmblem className="h-11 w-11" />
            <div>
              <h3 className="font-serif-display text-lg font-semibold text-[#FDFBF7]">
                International Gaudiya Sangha
              </h3>
              <p className="text-xs text-[#DFC286]">gaudiyasangha.org</p>
            </div>
          </div>
          <p className="mt-4 text-xs sm:text-sm text-[#FDFBF7]/75 leading-relaxed">
            A registered charitable spiritual trust preserving the eternal teachings of Sri
            Chaitanya Mahaprabhu across 22 branches worldwide.
          </p>
        </div>

        <div>
          <h4 className="font-serif-display text-lg font-semibold text-[#E6C27A] mb-3">
            6 Main Holy Centers
          </h4>
          <ul className="space-y-1.5 text-sm text-[#FDFBF7]/80">
            <li>
              <Link to="/centers/mayapur" className="hover:text-[#DFC286]">
                Sri Dham Mayapur (World HQ)
              </Link>
            </li>
            <li>
              <Link to="/centers/vrindaban" className="hover:text-[#DFC286]">
                Sri Vrindaban Dham
              </Link>
            </li>
            <li>
              <Link to="/centers/bankura" className="hover:text-[#DFC286]">
                Bankura Heritage Center
              </Link>
            </li>
            <li>
              <Link to="/centers/karol-bagh" className="hover:text-[#DFC286]">
                Karol Bagh (New Delhi)
              </Link>
            </li>
            <li>
              <Link to="/centers/jalpaiguri" className="hover:text-[#DFC286]">
                Jalpaiguri North Bengal Ashram
              </Link>
            </li>
            <li>
              <Link to="/centers/balurghat" className="hover:text-[#DFC286]">
                Balurghat South Dinajpur Center
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif-display text-lg font-semibold text-[#E6C27A] mb-3">
            Portal &amp; Governance
          </h4>
          <ul className="space-y-1.5 text-sm text-[#FDFBF7]/80">
            <li>
              <Link to="/branches" className="hover:text-[#DFC286]">
                All 22 Branches Directory
              </Link>
            </li>
            <li>
              <Link to="/#donate" className="hover:text-[#DFC286]">
                Online Seva &amp; 80G Donations
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-[#DFC286]">
                Trust &amp; Branch Admin Login
              </Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActivePolicy('refund')}
                className="hover:text-[#DFC286] text-left"
              >
                Donation &amp; Refund Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActivePolicy('privacy')}
                className="hover:text-[#DFC286] text-left"
              >
                Privacy Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActivePolicy('terms')}
                className="hover:text-[#DFC286] text-left"
              >
                Terms of Seva
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif-display text-lg font-semibold text-[#E6C27A] mb-3">
            Trust Registration &amp; Desk
          </h4>
          <p className="text-sm text-[#FDFBF7]/80">
            General: <span className="text-[#FDFBF7]">info@gaudiyasangha.org</span>
          </p>
          <p className="text-sm text-[#FDFBF7]/80 mt-1">
            Seva &amp; 80G: <span className="text-[#FDFBF7]">seva@gaudiyasangha.org</span>
          </p>
          <div className="mt-4 pt-3 border-t border-[#B88B3A]/30 space-y-1 text-xs text-[#FDFBF7]/70">
            <p>Reg. No.: {import.meta.env.VITE_TRUST_REG_NUMBER || 'S/45218/1984-85'}</p>
            <p>Trust PAN / 80G URN: {import.meta.env.VITE_TRUST_80G_URN || 'AAATI0000AF20214'}</p>
            <p className="text-[#DFC286]">12A &amp; 80G Certified Charitable Trust</p>
          </div>
        </div>
      </div>

      <div
        className="sangha-container mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#FDFBF7]/60"
        style={{ borderColor: 'var(--brand-gold-hairline)' }}
      >
        <span>© {new Date().getFullYear()} International Gaudiya Sangha. All rights reserved.</span>
        <span>Vrindavan Sandstone &amp; Heritage Silk • Gaudiyasangha.org</span>
      </div>

      {activePolicy && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1B36]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={POLICY_CONTENT[activePolicy].title}
          onClick={() => setActivePolicy(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-[#FDFBF7] text-[#2B2927] border border-[#B88B3A]/50 shadow-2xl overflow-hidden animate-sacred-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#16264C] text-[#FDFBF7] flex items-center justify-between">
              <h4 className="font-serif-display text-2xl font-semibold">
                {POLICY_CONTENT[activePolicy].title}
              </h4>
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                aria-label="Close policy modal"
                className="p-1.5 rounded border border-[#B88B3A]/40 hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-sm leading-relaxed">
              {POLICY_CONTENT[activePolicy].body.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
