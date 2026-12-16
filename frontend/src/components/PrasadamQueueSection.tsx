import React, { useEffect, useState } from 'react';
import {
  Utensils,
  Clock,
  Users,
  HeartHandshake,
  QrCode,
  CheckCircle2,
  RotateCcw,
  Truck,
  PackageCheck,
  Search,
} from 'lucide-react';
import branchesData from '../data/branches.json';
import type { Branch } from '../types/sangha';

const ALL_BRANCHES = branchesData.branches as Branch[];

const DINING_BATCHES = [
  '12:30 PM (Raj Bhoga)',
  '1:15 PM (Afternoon Batch)',
  '2:00 PM (Final Noon Batch)',
  '7:45 PM (Sandhya Prasadam)',
] as const;

const PRASADAM_BOXES = [
  'Nitya Bhoga Mahaprasadam Pack',
  'Family Feast Mahaprasadam Box',
  'Festival Laddu & Sweet Prasadam',
  'Sri Dham Dry Mahaprasadam Parcel',
] as const;

const DELIVERY_STAGES = [
  { key: 'RECEIVED', label: 'Order Received' },
  { key: 'OFFERED_AT_ALTAR', label: 'Offered at Altar' },
  { key: 'PACKED', label: 'Sanctified & Packed' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
] as const;

type RightTab = 'queue' | 'order' | 'track';

interface BoardState {
  branchSlug: string;
  nowServingBatch: string;
  nowServingRange: string;
  estimatedWaitMins: number;
  platesServedToday: number;
  waitingCount: number;
}

interface IssuedPass {
  tokenNumber: string;
  branchSlug: string;
  batchTime: string;
  devoteeName: string;
  guestCount: number;
  isPrioritySenior: boolean;
  issuedAt: string;
}

interface DeliveryOrder {
  orderCode: string;
  branchSlug: string;
  prasadamBox: string;
  quantity: number;
  devoteeName: string;
  city: string;
  pincode: string;
  status: string;
  courierNote: string | null;
  createdAt: string;
}

interface PrasadamQueueSectionProps {
  onSponsorPrasadam?: (branchName: string) => void;
}

export const PrasadamQueueSection: React.FC<PrasadamQueueSectionProps> = ({
  onSponsorPrasadam,
}) => {
  const [branchSlug, setBranchSlug] = useState('mayapur');
  const [activeTab, setActiveTab] = useState<RightTab>('queue');

  const [board, setBoard] = useState<BoardState>({
    branchSlug: 'mayapur',
    nowServingBatch: 'Batch A • 12:30 PM (Raj Bhoga)',
    nowServingRange: 'Tokens 101 – 140',
    estimatedWaitMins: 10,
    platesServedToday: 420,
    waitingCount: 18,
  });

  const [devoteeName, setDevoteeName] = useState('');
  const [guestCount, setGuestCount] = useState(2);
  const [batchTime, setBatchTime] = useState<string>(DINING_BATCHES[0]);
  const [isPrioritySenior, setIsPrioritySenior] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [issuedPass, setIssuedPass] = useState<IssuedPass | null>(null);

  const [prasadamBox, setPrasadamBox] = useState<string>(PRASADAM_BOXES[0]);
  const [quantity, setQuantity] = useState(1);
  const [orderName, setOrderName] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [orderEmail, setOrderEmail] = useState('');
  const [orderAddress, setOrderAddress] = useState('');
  const [orderCity, setOrderCity] = useState('');
  const [orderPincode, setOrderPincode] = useState('');
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<DeliveryOrder | null>(null);

  const [trackCode, setTrackCode] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<DeliveryOrder | null>(null);

  useEffect(() => {
    let active = true;
    const fetchBoard = async () => {
      try {
        const res = await fetch(`/api/prasadam?branch=${encodeURIComponent(branchSlug)}`);
        if (!res.ok) return;
        const data = (await res.json()) as BoardState;
        if (active && data.nowServingBatch) {
          setBoard(data);
        }
      } catch {
        // Keep current board display
      }
    };
    fetchBoard();
    const timer = window.setInterval(fetchBoard, 20_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [branchSlug]);

  const activeBranchName =
    ALL_BRANCHES.find((b) => b.slug === branchSlug)?.name || 'Mayapur';

  const handleGeneratePass = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorText('');

    try {
      const res = await fetch('/api/prasadam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchSlug,
          batchTime,
          devoteeName,
          guestCount,
          isPrioritySenior,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; pass?: IssuedPass; error?: string };
      if (!res.ok || !data.ok || !data.pass) {
        setErrorText(data.error || 'Unable to generate Prasadam token. Please retry.');
        setSubmitting(false);
        return;
      }
      setIssuedPass(data.pass);
      setDevoteeName('');
      setBoard((prev) => ({ ...prev, waitingCount: prev.waitingCount + 1 }));
    } catch {
      setErrorText('Network error while generating Prasadam pass.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePlaceDeliveryOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderSubmitting(true);
    setOrderError('');

    try {
      const res = await fetch('/api/prasadam-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchSlug,
          prasadamBox,
          quantity,
          devoteeName: orderName,
          phone: orderPhone,
          email: orderEmail,
          deliveryAddress: orderAddress,
          city: orderCity,
          pincode: orderPincode,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; order?: DeliveryOrder; error?: string };
      if (!res.ok || !data.ok || !data.order) {
        setOrderError(data.error || 'Unable to place Mahaprasadam delivery order.');
        setOrderSubmitting(false);
        return;
      }
      setConfirmedOrder(data.order);
      setTrackCode(data.order.orderCode);
      setTrackedOrder(data.order);
      setOrderName('');
      setOrderPhone('');
      setOrderEmail('');
      setOrderAddress('');
      setOrderCity('');
      setOrderPincode('');
    } catch {
      setOrderError('Network error while placing Mahaprasadam order.');
    } finally {
      setOrderSubmitting(false);
    }
  };

  const handleTrackLookup = async (e?: React.FormEvent, overrideCode?: string) => {
    e?.preventDefault();
    const code = (overrideCode || trackCode).trim().toUpperCase();
    if (!code) return;

    setTrackLoading(true);
    setTrackError('');

    try {
      const res = await fetch(`/api/prasadam-order?code=${encodeURIComponent(code)}`);
      const data = (await res.json()) as { ok?: boolean; order?: DeliveryOrder; error?: string };
      if (!res.ok || !data.ok || !data.order) {
        setTrackError(data.error || `Order ${code} not found.`);
        setTrackedOrder(null);
        setTrackLoading(false);
        return;
      }
      setTrackedOrder(data.order);
    } catch {
      setTrackError('Unable to reach Prasadam tracking service.');
    } finally {
      setTrackLoading(false);
    }
  };

  const handleSponsorClick = () => {
    onSponsorPrasadam?.(activeBranchName);
    const donateEl = document.getElementById('donate');
    if (donateEl) {
      donateEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const activeStageIndex = trackedOrder
    ? Math.max(
        0,
        DELIVERY_STAGES.findIndex((s) => s.key === trackedOrder.status)
      )
    : 0;

  return (
    <section id="prasadam" className="sangha-section sangha-container">
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
        <div className="inline-flex items-center justify-center gap-3 mb-2.5">
          <span className="h-[1px] w-6 bg-[#B88B3A]" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-[0.22em] uppercase text-[#B88B3A]">
            Anna Daan &amp; Mahaprasadam Delivery
          </span>
          <span className="h-[1px] w-6 bg-[#B88B3A]" aria-hidden="true" />
        </div>
        <h2 className="font-serif-display text-[clamp(2rem,3.8vw,2.75rem)] font-semibold text-[#16264C]">
          Prasadam Queue, Home Delivery &amp; Live Tracking
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-[#5E5852]">
          Book a temple dining token, order sanctified Mahaprasadam for home delivery, or track
          your parcel in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        <div className="lg:col-span-5 rounded-xl bg-[#16264C] text-[#FDFBF7] border border-[#B88B3A]/45 p-6 sm:p-7 flex flex-col justify-between shadow-md">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#2E7D32] animate-pulse" />
                <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#DFC286]">
                  Live Kitchen &amp; Hall Status
                </span>
              </div>
              <select
                value={branchSlug}
                onChange={(e) => setBranchSlug(e.target.value)}
                aria-label="Select Temple for Prasadam Queue"
                className="bg-[#0F1B36] border border-[#B88B3A]/45 rounded-md px-2.5 py-1 text-xs text-[#FDFBF7]"
              >
                {ALL_BRANCHES.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-lg bg-[#0F1B36]/90 border border-[#B88B3A]/35 p-5 space-y-2">
              <p className="text-[11px] uppercase tracking-wider text-[#DFC286]">Now Serving</p>
              <p className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#FDFBF7]">
                {board.nowServingRange}
              </p>
              <p className="text-xs text-[#FDFBF7]/80">{board.nowServingBatch}</p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-white/5 border border-[#B88B3A]/25 p-3">
                <Clock className="w-4 h-4 text-[#DFC286] mx-auto mb-1" />
                <p className="font-serif-display text-xl font-semibold">
                  ~{board.estimatedWaitMins}m
                </p>
                <p className="text-[10px] uppercase tracking-wider text-[#FDFBF7]/70">Est. Wait</p>
              </div>
              <div className="rounded-lg bg-white/5 border border-[#B88B3A]/25 p-3">
                <Users className="w-4 h-4 text-[#DFC286] mx-auto mb-1" />
                <p className="font-serif-display text-xl font-semibold">{board.waitingCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-[#FDFBF7]/70">In Queue</p>
              </div>
              <div className="rounded-lg bg-white/5 border border-[#B88B3A]/25 p-3">
                <Utensils className="w-4 h-4 text-[#DFC286] mx-auto mb-1" />
                <p className="font-serif-display text-xl font-semibold">
                  {board.platesServedToday}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-[#FDFBF7]/70">
                  Plates Today
                </p>
              </div>
            </div>

            <div className="rounded-md px-3.5 py-2.5 bg-[#F9ECEE] text-[#8E3B46] text-xs font-medium flex items-center justify-between gap-2">
              <span>Priority Senior Citizen &amp; Differently-Abled Lane</span>
              <span className="font-semibold uppercase text-[10px]">Active</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#B88B3A]/25 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#FDFBF7]/80">Support {activeBranchName} Anna Daan</span>
            <button
              type="button"
              onClick={handleSponsorClick}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold text-[#FDFBF7] bg-gradient-to-b from-[#DF7330] to-[#C85C1B] border-t border-[#F6B48B]/40 hover:brightness-105 transition-all"
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              Sponsor 50 Plates (₹1,100)
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#F5EFE6] border border-[#B88B3A]/35 border-t-2 border-t-[#B88B3A]/60 p-6 sm:p-8 flex flex-col justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-6" role="tablist" aria-label="Prasadam Options">
            {[
              { id: 'queue', label: 'Hall Queue Token', icon: QrCode },
              { id: 'order', label: 'Order Home Delivery', icon: Truck },
              { id: 'track', label: 'Track My Order', icon: PackageCheck },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id as RightTab)}
                  className={`min-h-[42px] px-3 py-2 rounded-md border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    active
                      ? 'bg-[#16264C] text-[#FDFBF7] border-[#16264C]'
                      : 'bg-[#FDFBF7] text-[#2B2927] border-[#B88B3A]/35 hover:border-[#B88B3A]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'queue' && (
            <div>
              {issuedPass ? (
                <div className="text-center space-y-5 animate-sacred-enter">
                  <CheckCircle2 className="w-12 h-12 mx-auto text-[#B88B3A]" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.22em] text-[#B88B3A] font-semibold">
                      Confirmed Digital Prasadam Pass
                    </p>
                    <h3 className="mt-1 font-serif-display text-3xl font-semibold text-[#16264C]">
                      Token {issuedPass.tokenNumber}
                    </h3>
                  </div>

                  <div className="max-w-md mx-auto rounded-xl bg-[#FDFBF7] border-2 border-[#B88B3A]/45 p-5 text-left space-y-3 shadow-sm">
                    <div className="flex items-center justify-between border-b border-[#B88B3A]/20 pb-3">
                      <div>
                        <p className="text-xs text-[#5E5852]">Devotee Name</p>
                        <p className="font-semibold text-[#16264C]">{issuedPass.devoteeName}</p>
                      </div>
                      <QrCode className="w-10 h-10 text-[#16264C]" />
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-[#5E5852] block">Center</span>
                        <span className="font-semibold text-[#16264C]">{activeBranchName}</span>
                      </div>
                      <div>
                        <span className="text-[#5E5852] block">Devotees</span>
                        <span className="font-semibold text-[#16264C]">
                          {issuedPass.guestCount}{' '}
                          {issuedPass.guestCount === 1 ? 'Person' : 'People'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#5E5852] block">Dining Batch</span>
                        <span className="font-semibold text-[#16264C]">{issuedPass.batchTime}</span>
                      </div>
                      <div>
                        <span className="text-[#5E5852] block">Seating Lane</span>
                        <span className="font-semibold text-[#8E3B46]">
                          {issuedPass.isPrioritySenior ? 'Priority Senior Lane' : 'General Hall'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIssuedPass(null)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider text-[#16264C] bg-[#FDFBF7] border border-[#B88B3A]/50 hover:bg-white"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Book Another Pass
                  </button>
                </div>
              ) : (
                <form onSubmit={handleGeneratePass} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="prasadam-name"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#16264C] mb-1.5"
                      >
                        Devotee Name *
                      </label>
                      <input
                        id="prasadam-name"
                        type="text"
                        required
                        placeholder="Enter your name"
                        value={devoteeName}
                        onChange={(e) => setDevoteeName(e.target.value)}
                        className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md px-4 py-2.5 text-sm text-[#2B2927]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="prasadam-guests"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#16264C] mb-1.5"
                      >
                        Number of Devotees
                      </label>
                      <select
                        id="prasadam-guests"
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md px-4 py-2.5 text-sm text-[#2B2927]"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? 'Devotee' : 'Devotees'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#16264C] mb-2">
                      Select Dining Batch (IST)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {DINING_BATCHES.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setBatchTime(slot)}
                          className={`text-left px-3.5 py-2.5 rounded-md border text-xs font-semibold transition-colors ${
                            batchTime === slot
                              ? 'bg-[#16264C] text-[#FDFBF7] border-[#16264C]'
                              : 'bg-[#FDFBF7] text-[#2B2927] border-[#B88B3A]/35 hover:border-[#B88B3A]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 text-xs sm:text-sm text-[#16264C] font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isPrioritySenior}
                      onChange={(e) => setIsPrioritySenior(e.target.checked)}
                      className="rounded border-[#B88B3A]"
                    />
                    Request Priority Senior Citizen / Differently-Abled Seating
                  </label>

                  {errorText && (
                    <p className="text-xs px-3 py-2 rounded bg-[#F9ECEE] text-[#8E3B46]">
                      {errorText}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-6 rounded-md text-sm font-semibold text-[#FDFBF7] bg-gradient-to-b from-[#DF7330] to-[#C85C1B] border-t border-[#F6B48B]/40 shadow-md hover:brightness-105 transition-all"
                  >
                    {submitting ? 'Generating Digital Token...' : 'Get Instant Prasadam Token'}
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === 'order' && (
            <div>
              {confirmedOrder ? (
                <div className="text-center space-y-5 animate-sacred-enter">
                  <CheckCircle2 className="w-12 h-12 mx-auto text-[#B88B3A]" />
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.22em] text-[#B88B3A] font-semibold">
                      Mahaprasadam Delivery Confirmed
                    </p>
                    <h3 className="mt-1 font-serif-display text-3xl font-semibold text-[#16264C]">
                      Order {confirmedOrder.orderCode}
                    </h3>
                  </div>

                  <div className="max-w-md mx-auto rounded-lg bg-[#FDFBF7] border border-[#B88B3A]/35 p-4 text-left text-xs space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[#5E5852]">Prasadam Pack:</span>
                      <span className="font-semibold text-[#16264C]">
                        {confirmedOrder.prasadamBox} × {confirmedOrder.quantity}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5E5852]">Delivery To:</span>
                      <span className="font-semibold text-[#16264C]">
                        {confirmedOrder.city} — {confirmedOrder.pincode}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5E5852]">Current Status:</span>
                      <span className="font-semibold text-[#D96B27]">{confirmedOrder.status}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('track');
                        handleTrackLookup(undefined, confirmedOrder.orderCode);
                      }}
                      className="px-5 py-2.5 rounded-md text-xs font-semibold text-white bg-[#16264C]"
                    >
                      Track This Order Live →
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmedOrder(null)}
                      className="px-5 py-2.5 rounded-md text-xs font-semibold text-[#16264C] bg-[#FDFBF7] border border-[#B88B3A]/50"
                    >
                      Order Another Box
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handlePlaceDeliveryOrder} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#16264C] mb-1">
                        Select Mahaprasadam Pack
                      </label>
                      <select
                        value={prasadamBox}
                        onChange={(e) => setPrasadamBox(e.target.value)}
                        className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md px-3.5 py-2.5 text-sm text-[#2B2927]"
                      >
                        {PRASADAM_BOXES.map((box) => (
                          <option key={box} value={box}>
                            {box}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#16264C] mb-1">
                        Quantity
                      </label>
                      <select
                        value={quantity}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md px-3.5 py-2.5 text-sm text-[#2B2927]"
                      >
                        {[1, 2, 3, 4, 5, 10].map((q) => (
                          <option key={q} value={q}>
                            {q} {q === 1 ? 'Box' : 'Boxes'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={orderName}
                      onChange={(e) => setOrderName(e.target.value)}
                      className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Mobile / WhatsApp *"
                      value={orderPhone}
                      onChange={(e) => setOrderPhone(e.target.value)}
                      className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="email"
                      placeholder="Email (Optional)"
                      value={orderEmail}
                      onChange={(e) => setOrderEmail(e.target.value)}
                      className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <input
                    type="text"
                    required
                    minLength={8}
                    placeholder="Full Delivery Address (House / Street / Landmark) *"
                    value={orderAddress}
                    onChange={(e) => setOrderAddress(e.target.value)}
                    className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md px-3.5 py-2.5 text-sm"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="City / District *"
                      value={orderCity}
                      onChange={(e) => setOrderCity(e.target.value)}
                      className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="text"
                      required
                      pattern="[0-9]{6}"
                      maxLength={6}
                      placeholder="6-Digit PIN Code *"
                      value={orderPincode}
                      onChange={(e) => setOrderPincode(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  {orderError && (
                    <p className="text-xs px-3 py-2 rounded bg-[#F9ECEE] text-[#8E3B46]">
                      {orderError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={orderSubmitting}
                    className="w-full py-3 px-6 rounded-md text-sm font-semibold text-[#FDFBF7] bg-gradient-to-b from-[#DF7330] to-[#C85C1B] border-t border-[#F6B48B]/40 shadow-md hover:brightness-105 transition-all"
                  >
                    {orderSubmitting
                      ? 'Confirming Mahaprasadam Order...'
                      : `Order Mahaprasadam Delivery (${activeBranchName})`}
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === 'track' && (
            <div className="space-y-5">
              <form onSubmit={(e) => handleTrackLookup(e)} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#5E5852] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Enter Tracking Code (e.g. MHP-2026-A1B2)"
                    value={trackCode}
                    onChange={(e) => setTrackCode(e.target.value.toUpperCase())}
                    className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md pl-10 pr-4 py-2.5 text-sm uppercase font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={trackLoading}
                  className="px-6 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider text-white bg-[#16264C] shrink-0"
                >
                  {trackLoading ? 'Checking...' : 'Track Order'}
                </button>
              </form>

              {trackError && (
                <p className="text-xs px-3 py-2 rounded bg-[#F9ECEE] text-[#8E3B46]">
                  {trackError}
                </p>
              )}

              {trackedOrder ? (
                <div className="rounded-lg bg-[#FDFBF7] border border-[#B88B3A]/35 p-5 space-y-5 animate-sacred-enter">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#B88B3A]/20 pb-3">
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#B88B3A]">
                        {trackedOrder.orderCode}
                      </p>
                      <h4 className="font-serif-display text-xl font-semibold text-[#16264C]">
                        {trackedOrder.prasadamBox} × {trackedOrder.quantity}
                      </h4>
                    </div>
                    <span className="text-xs font-medium text-[#5E5852]">
                      {trackedOrder.city} — {trackedOrder.pincode}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {DELIVERY_STAGES.map((stage, idx) => {
                      const done = idx <= activeStageIndex;
                      return (
                        <div
                          key={stage.key}
                          className={`rounded-md p-2.5 border text-center text-[11px] font-semibold ${
                            done
                              ? 'bg-[#16264C] text-[#FDFBF7] border-[#16264C]'
                              : 'bg-[#F5EFE6] text-[#5E5852] border-[#B88B3A]/25'
                          }`}
                        >
                          {stage.label}
                        </div>
                      );
                    })}
                  </div>

                  {trackedOrder.courierNote && (
                    <p className="text-xs text-[#2B2927] bg-[#F5EFE6] px-3.5 py-2.5 rounded border border-[#B88B3A]/20">
                      <strong className="text-[#16264C]">Dispatch Update:</strong>{' '}
                      {trackedOrder.courierNote}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-[#5E5852] text-center py-6">
                  Enter your <strong>MHP-2026-XXXX</strong> order code above to view live altar
                  offering and delivery progress.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
