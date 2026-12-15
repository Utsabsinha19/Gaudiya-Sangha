import React, { useMemo, useState } from 'react';
import { Send, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import branchesData from '../data/branches.json';
import type { Branch } from '../types/sangha';
import { TurnstileWidget } from './TurnstileWidget';

type InquiryTab = 'GENERAL' | 'SEVA' | 'CENTER_VISIT';

const ALL_BRANCHES = branchesData.branches as Branch[];

const SEVA_INQUIRY_CATEGORIES = [
  'Anna Daan / Prasadam Seva',
  'Deity Archana & Puja',
  'Festival Sponsorship',
  '80G Receipt / Donation Query',
] as const;

const GUEST_COUNT_OPTIONS = [
  '1 Devotee',
  '2–4 Devotees',
  'Family / Group (5+)',
] as const;

const INPUT_CLASS =
  'w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md px-4 py-3 text-sm text-[#2B2927] placeholder:text-[#5E5852]/60 focus:outline-none focus:border-[#16264C] focus:ring-2 focus:ring-[#B88B3A]/20 transition-colors';

const LABEL_CLASS =
  'block text-xs font-semibold uppercase tracking-wider text-[#16264C] mb-1.5';

export const ContactForm: React.FC = () => {
  const [inquiryType, setInquiryType] = useState<InquiryTab>('GENERAL');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [branchSlug, setBranchSlug] = useState('central-mayapur-hq');
  const [sevaCategory, setSevaCategory] = useState<string>(SEVA_INQUIRY_CATEGORIES[0]);
  const [arrivalDate, setArrivalDate] = useState('');
  const [guestCount, setGuestCount] = useState<string>(GUEST_COUNT_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorText, setErrorText] = useState('');
  const [confirmation, setConfirmation] = useState<{
    referenceNumber: string;
    routedTo: string;
  } | null>(null);

  const orderedBranches = useMemo(() => {
    const primary = ALL_BRANCHES.filter((b) => b.isPrimaryCenter);
    const others = ALL_BRANCHES.filter((b) => !b.isPrimaryCenter);
    return { primary, others };
  }, []);

  const messagePlaceholder =
    inquiryType === 'SEVA'
      ? 'Specify preferred Seva date, sankalpa name, or Prasadam details...'
      : inquiryType === 'CENTER_VISIT'
        ? 'Share arrival/departure dates, accommodation needs, or Ashram darshan requests...'
        : 'Write your spiritual inquiry, publication request, or message for the Sangha...';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!turnstileToken) {
      setStatus('error');
      setErrorText('Please complete the security verification check before sending.');
      return;
    }

    setStatus('submitting');
    setErrorText('');

    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryType,
          name,
          email,
          phone,
          branchSlug,
          sevaCategory: inquiryType === 'SEVA' ? sevaCategory : '',
          arrivalDate: inquiryType === 'CENTER_VISIT' ? arrivalDate : '',
          guestCount: inquiryType === 'CENTER_VISIT' ? guestCount : '',
          message,
          cfTurnstileResponse: turnstileToken,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        referenceNumber?: string;
        routedTo?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setStatus('error');
        setErrorText(data.error || 'Submission could not be verified. Please retry.');
        setTurnstileResetKey((k) => k + 1);
        return;
      }

      setConfirmation({
        referenceNumber: data.referenceNumber || 'GS-2026-VERIFIED',
        routedTo:
          data.routedTo ||
          (inquiryType === 'SEVA' ? 'seva@gaudiyasangha.org' : 'info@gaudiyasangha.org'),
      });
      setStatus('success');
      setName('');
      setEmail('');
      setPhone('');
      setArrivalDate('');
      setMessage('');
      setTurnstileResetKey((k) => k + 1);
    } catch {
      setStatus('error');
      setErrorText('Network error while delivering your inquiry. Please retry safely.');
      setTurnstileResetKey((k) => k + 1);
    }
  };

  const resetForm = () => {
    setStatus('idle');
    setConfirmation(null);
    setErrorText('');
  };

  return (
    <section id="contact" className="py-20 lg:py-28 sangha-container max-w-4xl">
      <div className="text-center mb-10 sm:mb-12">
        <div className="inline-flex items-center justify-center gap-3 mb-2.5">
          <span className="h-[1px] w-6 bg-[#B88B3A]" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-[0.22em] uppercase text-[#B88B3A]">
            Sangha Correspondence
          </span>
          <span className="h-[1px] w-6 bg-[#B88B3A]" aria-hidden="true" />
        </div>
        <h2 className="font-serif-display text-[clamp(2rem,3.8vw,2.75rem)] font-semibold text-[#16264C]">
          Inquiries &amp; Ashram Visits
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-[#5E5852]">
          Direct correspondence routed to{' '}
          <span className="font-medium text-[#16264C]">info@gaudiyasangha.org</span> &amp;{' '}
          <span className="font-medium text-[#16264C]">seva@gaudiyasangha.org</span>
        </p>
      </div>

      <div className="rounded-lg bg-[#F5EFE6] border border-[#B88B3A]/35 border-t-2 border-t-[#B88B3A]/60 p-6 sm:p-8 shadow-sm">
        {status === 'success' && confirmation ? (
          <div className="py-8 text-center animate-sacred-enter space-y-5">
            <CheckCircle2 className="w-14 h-14 mx-auto text-[#B88B3A]" />
            <div>
              <h3 className="font-serif-display text-3xl font-semibold text-[#16264C]">
                Inquiry Received with Gratitude
              </h3>
              <p className="mt-2 text-sm text-[#5E5852] max-w-md mx-auto">
                Your verified message has been dispatched to the Sangha Secretariat and will be
                answered shortly.
              </p>
            </div>

            <div className="max-w-sm mx-auto rounded-md bg-[#FDFBF7] border border-[#B88B3A]/30 p-4 text-xs space-y-2 text-left">
              <div className="flex justify-between gap-2">
                <span className="text-[#5E5852]">Reference Number:</span>
                <span className="font-mono font-semibold text-[#16264C]">
                  {confirmation.referenceNumber}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5E5852]">Routed To:</span>
                <span className="font-medium text-[#16264C]">{confirmation.routedTo}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider text-[#16264C] bg-[#FDFBF7] border border-[#B88B3A]/50 hover:bg-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="tablist" aria-label="Inquiry Type">
              {(
                [
                  { id: 'GENERAL', label: 'General Inquiry' },
                  { id: 'SEVA', label: 'Seva & Prasadam' },
                  { id: 'CENTER_VISIT', label: 'Pilgrimage / Visit' },
                ] as const
              ).map((tab) => {
                const active = inquiryType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setInquiryType(tab.id)}
                    className={`min-h-[44px] py-2.5 px-4 rounded-md border text-xs font-semibold tracking-wide transition-colors ${
                      active
                        ? 'bg-[#16264C] text-[#FDFBF7] border-[#16264C]'
                        : 'bg-[#FDFBF7] text-[#2B2927] border-[#B88B3A]/35 hover:border-[#B88B3A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inquiry-name" className={LABEL_CLASS}>
                  Full Name *
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  required
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="inquiry-email" className={LABEL_CLASS}>
                  Email Address *
                </label>
                <input
                  id="inquiry-email"
                  type="email"
                  required
                  placeholder="you@example.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inquiry-phone" className={LABEL_CLASS}>
                  Phone / WhatsApp (Optional)
                </label>
                <input
                  id="inquiry-phone"
                  type="tel"
                  placeholder="+91 98XXX XXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="inquiry-branch" className={LABEL_CLASS}>
                  Target Temple / Branch
                </label>
                <select
                  id="inquiry-branch"
                  value={branchSlug}
                  onChange={(e) => setBranchSlug(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="central-mayapur-hq">
                    All / Central Secretariat (Mayapur HQ)
                  </option>
                  <optgroup label="Primary Holy Centers">
                    {orderedBranches.primary.map((b) => (
                      <option key={b.slug} value={b.slug}>
                        {b.name} — {b.subtitle}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Regional Sangha Branches">
                    {orderedBranches.others.map((b) => (
                      <option key={b.slug} value={b.slug}>
                        {b.name} ({b.state})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>

            {inquiryType === 'SEVA' && (
              <div>
                <label htmlFor="inquiry-seva-category" className={LABEL_CLASS}>
                  Seva Category
                </label>
                <select
                  id="inquiry-seva-category"
                  value={sevaCategory}
                  onChange={(e) => setSevaCategory(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {SEVA_INQUIRY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {inquiryType === 'CENTER_VISIT' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inquiry-arrival-date" className={LABEL_CLASS}>
                    Expected Arrival Date
                  </label>
                  <input
                    id="inquiry-arrival-date"
                    type="date"
                    value={arrivalDate}
                    onChange={(e) => setArrivalDate(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="inquiry-guest-count" className={LABEL_CLASS}>
                    Number of Devotees / Guests
                  </label>
                  <select
                    id="inquiry-guest-count"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {GUEST_COUNT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="inquiry-message" className={LABEL_CLASS}>
                Message *
              </label>
              <textarea
                id="inquiry-message"
                rows={4}
                required
                minLength={10}
                placeholder={messagePlaceholder}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            {status === 'error' && errorText && (
              <div
                className="p-3.5 rounded-md text-sm flex items-center gap-2 border border-[#E8B4BC]"
                style={{
                  backgroundColor: 'var(--brand-lotus-tint)',
                  color: 'var(--brand-lotus-text)',
                }}
                role="alert"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorText}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
              <TurnstileWidget
                onVerify={(token) => setTurnstileToken(token)}
                onExpire={() => setTurnstileToken('')}
                resetKey={turnstileResetKey}
              />

              <button
                type="submit"
                disabled={!turnstileToken || status === 'submitting'}
                className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-md text-sm font-semibold text-[#FDFBF7] bg-gradient-to-b from-[#DF7330] to-[#C85C1B] border-t border-[#F6B48B]/40 shadow-md transition-all shrink-0 ${
                  !turnstileToken || status === 'submitting'
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:brightness-105'
                }`}
              >
                <Send className="w-4 h-4" />
                {status === 'submitting' ? 'Verifying & Sending...' : 'Send Verified Inquiry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
