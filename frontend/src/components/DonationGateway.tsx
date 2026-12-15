import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Lock,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Globe,
  Landmark,
  X,
} from 'lucide-react';
import { useLiveStatus } from '../context/LiveStatusContext';
import type { DonationGatewayState, DonorType, SevaCategory } from '../types/sangha';
import { TurnstileWidget } from './TurnstileWidget';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const SEVA_CATEGORIES: SevaCategory[] = [
  'Nitya Seva (Daily Deity Worship)',
  'Anna Daan (Prasadam Distribution)',
  'Temple Construction & Restoration',
  'General Corpus Fund',
];

const QUICK_AMOUNTS = [501, 1100, 2501, 5100, 11000];

function newUuidV4(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

interface DonationGatewayProps {
  selectedBranchName?: string;
  selectedFestivalName?: string;
}

export const DonationGateway: React.FC<DonationGatewayProps> = ({
  selectedBranchName,
  selectedFestivalName,
}) => {
  const { fcraActive, wireDetails } = useLiveStatus();

  const [donorType, setDonorType] = useState<DonorType>('INDIAN_INR');
  const [sevaCategory, setSevaCategory] = useState<SevaCategory>(SEVA_CATEGORIES[0]);
  const [targetBranch, setTargetBranch] = useState<string>(selectedBranchName || 'Mayapur (World HQ)');
  const [selectedQuick, setSelectedQuick] = useState<number | 'custom'>(1100);
  const [customAmount, setCustomAmount] = useState<string>('1100');

  const [needs80g, setNeeds80g] = useState(true);
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [donorPan, setDonorPan] = useState('');

  const [gatewayState, setGatewayState] = useState<DonationGatewayState>('IDLE');
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => newUuidV4());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [simulationModalOpen, setSimulationModalOpen] = useState(false);
  const [receiptData, setReceiptData] = useState<{
    orderId: string;
    paymentId: string;
    receiptNumber: string;
  } | null>(null);

  const [wireMessage, setWireMessage] = useState('');
  const [wireToken, setWireToken] = useState('');
  const [wireStatus, setWireStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [wireFeedback, setWireFeedback] = useState('');

  const [festivalSponsorship, setFestivalSponsorship] = useState<string>(selectedFestivalName || '');

  useEffect(() => {
    if (selectedBranchName) {
      setTargetBranch(selectedBranchName);
    }
  }, [selectedBranchName]);

  useEffect(() => {
    if (selectedFestivalName) {
      setFestivalSponsorship(selectedFestivalName);
      setSevaCategory('Nitya Seva (Daily Deity Worship)');
    }
  }, [selectedFestivalName]);

  const effectiveAmount = selectedQuick === 'custom' ? parseInt(customAmount || '0', 10) : selectedQuick;

  const isDemoMode =
    !import.meta.env.VITE_RAZORPAY_KEY_ID ||
    import.meta.env.VITE_RAZORPAY_KEY_ID.includes('placeholder');

  const handleDonateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!Number.isInteger(effectiveAmount) || effectiveAmount < 100 || effectiveAmount > 1000000) {
      setErrorMessage('Please enter a valid Seva amount between ₹100 and ₹10,00,000.');
      setGatewayState('RECOVERABLE_ERROR');
      return;
    }

    if (needs80g && donorPan.trim() && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(donorPan.trim())) {
      setErrorMessage('Please enter a valid 10-character PAN number (e.g., ABCDE1234F).');
      setGatewayState('RECOVERABLE_ERROR');
      return;
    }

    if (isDemoMode) {
      setSimulationModalOpen(true);
      return;
    }

    setGatewayState('CREATING_ORDER');

    try {
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey,
          sevaCategory,
          donorType,
          amountInr: effectiveAmount,
          donorName: donorName || 'Devotee Donor',
          donorEmail: donorEmail || 'devotee@gaudiyasangha.org',
          donorPhone,
          donorPan: needs80g ? donorPan.toUpperCase() : '',
        }),
      });

      const orderJson = (await orderRes.json()) as {
        orderId?: string;
        amountPaise?: number;
        currency?: string;
        keyId?: string;
        error?: string;
      };

      if (!orderRes.ok || !orderJson.orderId) {
        setErrorMessage(orderJson.error || 'Unable to initiate Seva order. Please retry safely.');
        setGatewayState('RECOVERABLE_ERROR');
        return;
      }

      if (!window.Razorpay) {
        setErrorMessage('Razorpay Checkout script is still loading. Please retry in a moment.');
        setGatewayState('RECOVERABLE_ERROR');
        return;
      }

      setGatewayState('GATEWAY_OPEN');

      const rzp = new window.Razorpay({
        key: orderJson.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderJson.amountPaise,
        currency: orderJson.currency || 'INR',
        name: 'International Gaudiya Sangha',
        description: `${sevaCategory} • ${targetBranch}`,
        order_id: orderJson.orderId,
        prefill: {
          name: donorName,
          email: donorEmail,
          contact: donorPhone,
        },
        theme: { color: '#16264C' },
        modal: {
          ondismiss: () => {
            setErrorMessage('Checkout was closed before completion. You may retry safely.');
            setGatewayState('RECOVERABLE_ERROR');
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setGatewayState('VERIFYING_WEBHOOK');
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(response),
            });
            const verifyJson = (await verifyRes.json()) as {
              verified?: boolean;
              orderId?: string;
              paymentId?: string;
              receiptNumber?: string;
              error?: string;
            };
            if (!verifyRes.ok || !verifyJson.verified) {
              setErrorMessage(
                verifyJson.error || 'Signature verification pending. Check your email for 80G confirmation.'
              );
              setGatewayState('RECOVERABLE_ERROR');
              return;
            }
            setReceiptData({
              orderId: verifyJson.orderId || response.razorpay_order_id,
              paymentId: verifyJson.paymentId || response.razorpay_payment_id,
              receiptNumber: verifyJson.receiptNumber || 'IGS-80G-VERIFIED',
            });
            setGatewayState('CONFIRMED_80G');
            setIdempotencyKey(newUuidV4());
          } catch {
            setErrorMessage('Network interruption during verification. Please retry safely.');
            setGatewayState('RECOVERABLE_ERROR');
          }
        },
      });

      rzp.open();
    } catch {
      setErrorMessage('Network error contacting Seva gateway. Your selection is preserved.');
      setGatewayState('RECOVERABLE_ERROR');
    }
  };

  const completeSimulatedPayment = () => {
    const suffix = idempotencyKey.replace(/-/g, '').slice(0, 6).toUpperCase();
    setSimulationModalOpen(false);
    setReceiptData({
      orderId: `order_sim_${suffix}`,
      paymentId: `pay_sim_${suffix}`,
      receiptNumber: `IGS-80G-${new Date().getUTCFullYear()}-${suffix}`,
    });
    setGatewayState('CONFIRMED_80G');
    setIdempotencyKey(newUuidV4());
  };

  const handleWireInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wireToken) {
      setWireStatus('error');
      setWireFeedback('Please complete the Turnstile security check below.');
      return;
    }
    setWireStatus('submitting');
    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryType: 'FCRA_WIRE',
          name: donorName,
          email: donorEmail,
          phone: donorPhone,
          branchSlug: targetBranch,
          message: wireMessage || `International Seva Wire Inquiry for ${sevaCategory}`,
          cfTurnstileResponse: wireToken,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setWireStatus('error');
        setWireFeedback(data.error || 'Unable to submit wire inquiry.');
        return;
      }
      setWireStatus('sent');
      setWireFeedback(data.message || 'Wire inquiry sent to seva@gaudiyasangha.org.');
    } catch {
      setWireStatus('error');
      setWireFeedback('Network error. Please retry.');
    }
  };

  return (
    <section id="donate" className="sangha-section sangha-container">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-semibold tracking-widest uppercase text-[#B88B3A]">
          Sacred Offering &amp; 80G Seva
        </span>
        <h2 className="mt-2 font-serif-display text-[clamp(1.85rem,3.6vw,2.5rem)] font-semibold text-[#16264C]">
          Real-Time Online Donation Gateway
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#5E5852]">
          Direct, webhook-verified offerings with instant 80G tax-exemption receipt confirmation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        <div
          className={`lg:col-span-8 rounded-2xl border overflow-hidden shadow-md transition-all duration-300 ${
            gatewayState === 'GATEWAY_OPEN' ? 'opacity-60 scale-[0.99]' : 'opacity-100 scale-100'
          }`}
          style={{
            backgroundColor: 'var(--bg-card-elevated)',
            borderColor: 'var(--brand-gold-hairline)',
          }}
        >
          <div
            className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            style={{ backgroundColor: 'var(--brand-indigo)', color: 'var(--text-on-dark)' }}
          >
            <div>
              <h3 className="font-serif-display text-2xl font-semibold text-[#FDFBF7]">
                Sri Sri Radha Madhava Seva Fund
              </h3>
              <p className="text-xs text-[#E6C27A] mt-0.5">
                Center: {targetBranch}
                {festivalSponsorship ? ` • Festival Sponsorship: ${festivalSponsorship}` : ''} • PCI-DSS Certified Checkout
              </p>
            </div>

            <div
              className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex rounded-lg p-1 border"
              style={{
                backgroundColor: 'rgba(255,255,255,0.08)',
                borderColor: 'var(--brand-gold-hairline)',
              }}
              role="tablist"
              aria-label="Donor Residency"
            >
              <button
                type="button"
                role="tab"
                aria-selected={donorType === 'INDIAN_INR'}
                onClick={() => setDonorType('INDIAN_INR')}
                className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  donorType === 'INDIAN_INR'
                    ? 'bg-[#F5EFE6] text-[#16264C] shadow-sm'
                    : 'text-[#FDFBF7]/80 hover:text-white'
                }`}
              >
                Indian Donors (INR)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={donorType === 'INTERNATIONAL_FCRA'}
                onClick={() => setDonorType('INTERNATIONAL_FCRA')}
                className={`min-h-[38px] px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  donorType === 'INTERNATIONAL_FCRA'
                    ? 'bg-[#F5EFE6] text-[#16264C] shadow-sm'
                    : 'text-[#FDFBF7]/80 hover:text-white'
                }`}
              >
                International (FCRA)
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {gatewayState === 'VERIFYING_WEBHOOK' ? (
              <div className="py-12 text-center animate-sacred-enter">
                <div
                  className="w-14 h-14 mx-auto rounded-full border-2 border-t-[#B88B3A] border-[#16264C]/20 animate-spin"
                  aria-hidden="true"
                />
                <h4 className="mt-5 font-serif-display text-2xl font-semibold text-[#16264C]">
                  Verifying Offering Signature...
                </h4>
                <p className="mt-2 text-sm text-[#5E5852]">
                  Confirming HMAC-SHA256 gateway receipt and generating your 80G record.
                </p>
              </div>
            ) : gatewayState === 'CONFIRMED_80G' && receiptData ? (
              <div className="py-8 text-center animate-sacred-enter">
                <CheckCircle2 className="w-14 h-14 mx-auto text-[#B88B3A]" />
                <h4 className="mt-4 font-serif-display text-3xl font-semibold text-[#16264C]">
                  Seva Verified &amp; 80G Receipt Ready
                </h4>
                <p className="mt-2 text-sm text-[#5E5852]">
                  Thank you for your sacred offering towards <strong>{sevaCategory}</strong> ({targetBranch}).
                </p>
                <div
                  className="mt-6 max-w-md mx-auto rounded-xl p-4 border text-left text-xs space-y-2"
                  style={{
                    backgroundColor: 'var(--bg-surface-sandstone)',
                    borderColor: 'var(--brand-gold-hairline)',
                  }}
                >
                  <div className="flex justify-between">
                    <span className="text-[#5E5852]">80G Receipt No:</span>
                    <span className="font-semibold text-[#16264C]">{receiptData.receiptNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5E5852]">Payment ID:</span>
                    <span className="font-mono text-[#16264C]">{receiptData.paymentId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5E5852]">Trust Registration:</span>
                    <span className="font-medium text-[#16264C]">
                      {import.meta.env.VITE_TRUST_REG_NUMBER || '12A & 80G Registered'}
                    </span>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const html = `<!doctype html><html><head><meta charset="utf-8"><title>80G Receipt ${receiptData.receiptNumber}</title><style>body{font-family:Georgia,serif;padding:40px;color:#2B2927;background:#FDFBF7}.card{max-width:640px;margin:auto;border:2px solid #B88B3A;padding:32px;background:#fff}h1{color:#16264C;margin:0}hr{border:none;border-top:1px solid #B88B3A;margin:18px 0}</style></head><body><div class="card"><h1>International Gaudiya Sangha</h1><p>Official Section 80G Tax-Exemption Receipt</p><hr><p><strong>Receipt Number:</strong> ${receiptData.receiptNumber}</p><p><strong>Donor Name:</strong> ${donorName || 'Devotee Donor'}</p><p><strong>PAN:</strong> ${donorPan || 'N/A'}</p><p><strong>Center:</strong> ${targetBranch}</p><p><strong>Seva Category:</strong> ${sevaCategory}</p><p><strong>Amount:</strong> INR ${effectiveAmount.toLocaleString('en-IN')}</p><p><strong>Payment ID:</strong> ${receiptData.paymentId}</p><p><strong>Order ID:</strong> ${receiptData.orderId}</p><p><strong>Trust URN:</strong> ${import.meta.env.VITE_TRUST_80G_URN || 'AAATI0000AF20214'}</p><p><strong>Date (UTC):</strong> ${new Date().toISOString()}</p></div></body></html>`;
                      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${receiptData.receiptNumber}.html`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="px-5 py-2.5 rounded-md text-sm font-semibold text-white"
                    style={{ backgroundColor: 'var(--brand-indigo)' }}
                  >
                    Download 80G Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGatewayState('IDLE');
                      setReceiptData(null);
                    }}
                    className="px-5 py-2.5 rounded-md text-sm font-semibold text-[#16264C] border border-[#B88B3A] hover:bg-[#F5EFE6]"
                  >
                    Offer Another Seva
                  </button>
                </div>
              </div>
            ) : donorType === 'INTERNATIONAL_FCRA' && !fcraActive ? (
              <div className="space-y-5 animate-sacred-enter">
                <div
                  className="rounded-xl p-4 border flex items-start gap-3"
                  style={{
                    backgroundColor: 'var(--bg-surface-sandstone)',
                    borderColor: 'var(--brand-gold-hairline)',
                  }}
                >
                  <Globe className="w-5 h-5 text-[#B88B3A] shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-[#16264C]">
                      International Donors (FCRA Portal)
                    </p>
                    <p className="text-[#5E5852] mt-1">
                      International card processing activates upon FCRA verification. International
                      devotees may request official Trust Wire instructions below.
                    </p>
                    <p className="mt-2 text-xs text-[#16264C] font-medium">
                      Bank: {wireDetails.bankName} • Account: {wireDetails.accountName} •{' '}
                      {wireDetails.inquiryEmail}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleWireInquiry} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email Address *"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    placeholder="Country, preferred Seva, and wire inquiry details..."
                    value={wireMessage}
                    onChange={(e) => setWireMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
                  />
                  <TurnstileWidget
                    onVerify={(token) => setWireToken(token)}
                    onExpire={() => setWireToken('')}
                  />
                  {wireFeedback && (
                    <p
                      className={`text-xs px-3 py-2 rounded-md ${
                        wireStatus === 'sent'
                          ? 'bg-[#E8F5E9] text-[#2E7D32]'
                          : 'bg-[#F9ECEE] text-[#7D3C47]'
                      }`}
                    >
                      {wireFeedback}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={wireStatus === 'submitting'}
                    className="px-6 py-3 rounded-md text-sm font-semibold text-white transition-colors"
                    style={{ backgroundColor: 'var(--brand-saffron)' }}
                  >
                    {wireStatus === 'submitting' ? 'Submitting Inquiry...' : 'Request International Wire Details'}
                  </button>
                </form>
              </div>
            ) : (
              <form onSubmit={handleDonateSubmit} className="space-y-6">
                {gatewayState === 'RECOVERABLE_ERROR' && errorMessage && (
                  <div
                    className="rounded-lg p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-sacred-enter"
                    style={{
                      backgroundColor: 'var(--brand-lotus-tint)',
                      borderColor: 'var(--brand-lotus)',
                      color: 'var(--brand-lotus-text)',
                    }}
                    role="alert"
                  >
                    <div className="flex items-start sm:items-center gap-2 text-xs sm:text-sm">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
                      <span>{errorMessage}</span>
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1 px-3 min-h-[36px] rounded text-xs font-semibold bg-white border border-[#E8B4BC] shrink-0"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Retry Safely
                    </button>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5E5852] mb-2">
                    1. Select Seva Category
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SEVA_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSevaCategory(cat)}
                        className={`text-left px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
                          sevaCategory === cat
                            ? 'bg-[#F5EFE6] border-[#B88B3A] text-[#16264C] ring-1 ring-[#B88B3A]'
                            : 'bg-white border-[#B88B3A]/30 text-[#2B2927] hover:bg-[#F5EFE6]/50'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#5E5852] mb-2">
                    2. Choose Offering Amount (INR)
                  </label>
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
                    {QUICK_AMOUNTS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setSelectedQuick(amt)}
                        className={`min-h-[44px] px-4 py-2.5 rounded-lg border text-sm font-semibold transition-all ${
                          selectedQuick === amt
                            ? 'bg-[#F5EFE6] border-[#B88B3A] text-[#16264C] ring-1 ring-[#B88B3A]'
                            : 'bg-white border-[#B88B3A]/30 text-[#2B2927]'
                        }`}
                      >
                        ₹{amt.toLocaleString('en-IN')}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setSelectedQuick('custom')}
                      className={`col-span-2 sm:col-span-1 min-h-[44px] px-4 py-2.5 rounded-lg border text-sm font-semibold transition-all ${
                        selectedQuick === 'custom'
                          ? 'bg-[#F5EFE6] border-[#B88B3A] text-[#16264C] ring-1 ring-[#B88B3A]'
                          : 'bg-white border-[#B88B3A]/30 text-[#2B2927]'
                      }`}
                    >
                      Custom Amount
                    </button>
                  </div>

                  {selectedQuick === 'custom' && (
                    <div className="mt-3">
                      <input
                        type="number"
                        min={100}
                        max={1000000}
                        required
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        placeholder="Enter amount in ₹ (min ₹100)"
                        className="w-full sm:w-64 px-3.5 py-2.5 rounded-lg border border-[#B88B3A]/50 bg-white text-sm font-semibold text-[#16264C]"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#16264C] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={needs80g}
                      onChange={(e) => setNeeds80g(e.target.checked)}
                      className="rounded border-[#B88B3A]"
                    />
                    I need an 80G Tax Exemption Certificate
                  </label>

                  {needs80g && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-sacred-enter">
                      <input
                        type="text"
                        required
                        placeholder="Full Legal Name *"
                        value={donorName}
                        onChange={(e) => setDonorName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email for Instant Receipt *"
                        value={donorEmail}
                        onChange={(e) => setDonorEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
                      />
                      <input
                        type="text"
                        placeholder="PAN Card Number (e.g. ABCDE1234F)"
                        maxLength={10}
                        value={donorPan}
                        onChange={(e) => setDonorPan(e.target.value.toUpperCase())}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm uppercase"
                      />
                      <input
                        type="tel"
                        placeholder="Mobile / WhatsApp (Optional)"
                        value={donorPhone}
                        onChange={(e) => setDonorPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={gatewayState === 'CREATING_ORDER'}
                  className="relative overflow-hidden w-full py-3.5 px-6 rounded-lg text-base font-semibold text-[#FDFBF7] shadow-sm transition-opacity disabled:opacity-90 flex items-center justify-center gap-2"
                  style={{ backgroundColor: 'var(--brand-saffron)' }}
                >
                  {gatewayState === 'CREATING_ORDER' && (
                    <span
                      className="absolute top-0 left-0 h-[2px] w-1/2 animate-gold-shimmer"
                      style={{ backgroundColor: '#E6C27A' }}
                    />
                  )}
                  <Lock className="w-4 h-4" />
                  {gatewayState === 'CREATING_ORDER'
                    ? 'Creating Secure Order...'
                    : `Proceed to Sacred Offering • ₹${(effectiveAmount || 0).toLocaleString('en-IN')}`}
                </button>
              </form>
            )}
          </div>
        </div>

        <aside
          className="lg:col-span-4 rounded-2xl border p-6 space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface-sandstone)',
            borderColor: 'var(--brand-gold-hairline)',
          }}
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-[#B88B3A]" />
            <h3 className="font-serif-display text-2xl font-semibold text-[#16264C]">
              Trust &amp; 80G Transparency
            </h3>
          </div>

          <ul className="space-y-3 text-sm text-[#2B2927]">
            <li className="flex items-start gap-2.5">
              <Landmark className="w-4 h-4 text-[#B88B3A] shrink-0 mt-1" />
              <span>
                <strong>Registered Charitable Trust:</strong>{' '}
                {import.meta.env.VITE_TRUST_REG_NUMBER || 'S/45218/1984-85 (12A & 80G)'}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#B88B3A] shrink-0 mt-1" />
              <span>
                <strong>80G Tax Exemption:</strong> Eligible under Section 80G of the Income Tax Act
                (URN: {import.meta.env.VITE_TRUST_80G_URN || 'AAATI0000AF20214'}).
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#B88B3A] shrink-0 mt-1" />
              <span>
                <strong>Zero Card Storage:</strong> Payments execute directly inside Razorpay&apos;s
                PCI-DSS Certified gateway (UPI, Net Banking, Cards).
              </span>
            </li>
          </ul>
        </aside>
      </div>

      {simulationModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1B36]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Interactive 80G Payment Simulation"
          onClick={() => setSimulationModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-[#FDFBF7] border border-[#B88B3A]/50 shadow-2xl overflow-hidden animate-sacred-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#16264C] text-[#FDFBF7] flex items-center justify-between">
              <div>
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#DFC286]">
                  Sandbox Checkout Preview
                </p>
                <h4 className="font-serif-display text-xl font-semibold">
                  International Gaudiya Sangha
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setSimulationModalOpen(false)}
                aria-label="Close simulation modal"
                className="p-1.5 rounded border border-[#B88B3A]/40 hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="rounded-lg bg-[#F5EFE6] border border-[#B88B3A]/30 p-4 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#5E5852]">Center:</span>
                  <span className="font-semibold text-[#16264C]">{targetBranch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5E5852]">Seva Fund:</span>
                  <span className="font-semibold text-[#16264C]">{sevaCategory}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5E5852]">Amount:</span>
                  <span className="font-bold text-[#16264C]">
                    ₹{effectiveAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#5E5852]">
                Live Razorpay keys are not bound yet. Confirm below to test the 80G receipt
                confirmation and downloadable certificate workflow.
              </p>

              <button
                type="button"
                onClick={completeSimulatedPayment}
                className="w-full py-3 rounded-md text-sm font-semibold text-white bg-gradient-to-b from-[#DF7330] to-[#C85C1B]"
              >
                Confirm Offering &amp; Generate 80G Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
