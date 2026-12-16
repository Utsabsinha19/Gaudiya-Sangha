import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  Megaphone,
  IndianRupee,
  Mail,
  CheckCircle2,
  Download,
  Building2,
  History,
} from 'lucide-react';
import branchesData from '../data/branches.json';
import type { Branch } from '../types/sangha';

const ALL_BRANCHES = branchesData.branches as Branch[];

interface OverviewResponse {
  user: {
    name: string;
    email: string;
    role: 'TRUST_ADMIN' | 'BRANCH_ADMIN';
    branchSlug: string | null;
  };
  stats: {
    totalCapturedInr: number;
    totalDonations: number;
    totalInquiries: number;
  };
  recentDonations: Array<{
    id: number;
    razorpay_order_id: string;
    seva_category: string;
    amount_inr: number;
    donor_name: string;
    status: string;
    receipt_number: string | null;
    created_at: string;
  }>;
  recentInquiries: Array<{
    id: number;
    inquiry_type: string;
    name: string;
    email: string;
    message: string;
    created_at: string;
  }>;
  auditLogs?: Array<{
    id: number;
    actor_email: string;
    actor_role: string;
    action: string;
    target_resource: string;
    created_at: string;
  }>;
}

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [bannerActive, setBannerActive] = useState(false);
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerSaved, setBannerSaved] = useState(false);

  const [branchSlug, setBranchSlug] = useState('mayapur');
  const [branchPhone, setBranchPhone] = useState('');
  const [branchContact, setBranchContact] = useState('');
  const [branchNotice, setBranchNotice] = useState('');
  const [branchSaved, setBranchSaved] = useState('');

  const [queueBatch, setQueueBatch] = useState('Batch B • 1:15 PM (Afternoon Batch)');
  const [queueRange, setQueueRange] = useState('Tokens 141 – 180');
  const [queueWait, setQueueWait] = useState(12);
  const [queuePlates, setQueuePlates] = useState(520);
  const [queueSaved, setQueueSaved] = useState(false);

  const [dispatchCode, setDispatchCode] = useState('');
  const [dispatchStatus, setDispatchStatus] = useState('OUT_FOR_DELIVERY');
  const [dispatchNote, setDispatchNote] = useState('');
  const [dispatchMessage, setDispatchMessage] = useState('');

  const loadOverview = () => {
    fetch('/api/admin/overview')
      .then(async (res) => {
        if (res.status === 401) {
          navigate('/login');
          return;
        }
        if (res.ok) {
          const json = (await res.json()) as OverviewResponse;
          setData(json);
          if (json.user.role === 'BRANCH_ADMIN' && json.user.branchSlug) {
            setBranchSlug(json.user.branchSlug);
          }
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    navigate('/login');
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerSaved(false);
    const res = await fetch('/api/admin/banner', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        active: bannerActive,
        title: bannerTitle,
        subtitle: bannerSubtitle,
      }),
    });
    if (res.ok) {
      setBannerSaved(true);
      loadOverview();
    }
  };

  const handleSaveBranchOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    setBranchSaved('');
    const res = await fetch('/api/admin/branch-override', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        branchSlug,
        phone: branchPhone,
        contactPerson: branchContact,
        festivalNotice: branchNotice,
      }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (res.ok && json.ok) {
      setBranchSaved(`Live update saved for ${branchSlug}.`);
      loadOverview();
    } else {
      setBranchSaved(json.error || 'Unable to update branch.');
    }
  };

  const handleSaveQueueBoard = async (e: React.FormEvent) => {
    e.preventDefault();
    setQueueSaved(false);
    const res = await fetch('/api/prasadam', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        branchSlug,
        nowServingBatch: queueBatch,
        nowServingRange: queueRange,
        estimatedWaitMins: Number(queueWait),
        platesServedToday: Number(queuePlates),
      }),
    });
    if (res.ok) {
      setQueueSaved(true);
    }
  };

  const handleUpdateDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    setDispatchMessage('');
    const res = await fetch('/api/prasadam-order', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderCode: dispatchCode.trim().toUpperCase(),
        status: dispatchStatus,
        courierNote: dispatchNote,
      }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (res.ok && json.ok) {
      setDispatchMessage(`Order ${dispatchCode.toUpperCase()} updated to ${dispatchStatus}.`);
    } else {
      setDispatchMessage(json.error || 'Unable to update delivery order.');
    }
  };

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-[#5E5852]">
        Verifying Trust session...
      </main>
    );
  }

  if (!data) return null;

  return (
    <main className="sangha-container py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#B88B3A]">
            {data.user.role} • {data.user.email}
          </span>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#16264C]">
            Sangha Operations Console
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/api/admin/export-10bd"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-semibold text-white"
            style={{ backgroundColor: 'var(--brand-indigo)' }}
          >
            <Download className="w-4 h-4 text-[#B88B3A]" />
            Export Form 10BD CSV
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[#B88B3A] text-sm font-semibold text-[#16264C] hover:bg-[#F5EFE6]"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Live Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div
          className="rounded-xl border p-5"
          style={{ backgroundColor: 'var(--bg-card-elevated)', borderColor: 'var(--brand-gold-hairline)' }}
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#5E5852]">
            <IndianRupee className="w-4 h-4 text-[#B88B3A]" />
            Verified Seva Volume
          </div>
          <p className="mt-2 font-serif-display text-3xl font-semibold text-[#16264C]">
            ₹{data.stats.totalCapturedInr.toLocaleString('en-IN')}
          </p>
        </div>
        <div
          className="rounded-xl border p-5"
          style={{ backgroundColor: 'var(--bg-card-elevated)', borderColor: 'var(--brand-gold-hairline)' }}
        >
          <div className="text-xs font-semibold uppercase text-[#5E5852]">Total Orders</div>
          <p className="mt-2 font-serif-display text-3xl font-semibold text-[#16264C]">
            {data.stats.totalDonations}
          </p>
        </div>
        <div
          className="rounded-xl border p-5"
          style={{ backgroundColor: 'var(--bg-card-elevated)', borderColor: 'var(--brand-gold-hairline)' }}
        >
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#5E5852]">
            <Mail className="w-4 h-4 text-[#B88B3A]" />
            Verified Inquiries
          </div>
          <p className="mt-2 font-serif-display text-3xl font-semibold text-[#16264C]">
            {data.stats.totalInquiries}
          </p>
        </div>
      </div>

      {/* Live Festival Banner Control */}
      <section
        className="rounded-xl border p-6"
        style={{ backgroundColor: 'var(--bg-surface-sandstone)', borderColor: 'var(--brand-gold-hairline)' }}
      >
        <h2 className="font-serif-display text-2xl font-semibold text-[#16264C] flex items-center gap-2 mb-4">
          <Megaphone className="w-5 h-5 text-[#D96B27]" />
          Live Festival Micro-Bar Notice (Edge KV)
        </h2>
        <form onSubmit={handleSaveBanner} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          <label className="lg:col-span-2 flex items-center gap-2 text-sm font-medium min-h-[40px]">
            <input
              type="checkbox"
              checked={bannerActive}
              onChange={(e) => setBannerActive(e.target.checked)}
            />
            Active
          </label>
          <input
            type="text"
            required
            value={bannerTitle}
            onChange={(e) => setBannerTitle(e.target.value)}
            placeholder="e.g. Sri Krishna Janmashtami Live Mahotsav"
            className="lg:col-span-4 px-3 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm min-h-[42px]"
          />
          <input
            type="text"
            value={bannerSubtitle}
            onChange={(e) => setBannerSubtitle(e.target.value)}
            placeholder="Optional subtitle"
            className="lg:col-span-4 px-3 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm min-h-[42px]"
          />
          <button
            type="submit"
            className="lg:col-span-2 py-2.5 px-4 rounded-lg text-sm font-semibold text-white min-h-[42px]"
            style={{ backgroundColor: 'var(--brand-saffron)' }}
          >
            Publish
          </button>
        </form>
        {bannerSaved && (
          <p className="mt-2 text-xs text-[#2E7D32] flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Live festival banner updated in Cloudflare KV.
          </p>
        )}
      </section>

      {/* Branch-Scoped Live Override Editor */}
      <section
        className="rounded-xl border p-6"
        style={{ backgroundColor: 'var(--bg-card-elevated)', borderColor: 'var(--brand-gold-hairline)' }}
      >
        <h2 className="font-serif-display text-2xl font-semibold text-[#16264C] flex items-center gap-2 mb-4">
          <Building2 className="w-5 h-5 text-[#B88B3A]" />
          Branch Contact &amp; Notice Override (RBAC Scoped)
        </h2>
        <form onSubmit={handleSaveBranchOverride} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={branchSlug}
            disabled={data.user.role === 'BRANCH_ADMIN'}
            onChange={(e) => setBranchSlug(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
          >
            {ALL_BRANCHES.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={branchPhone}
            onChange={(e) => setBranchPhone(e.target.value)}
            placeholder="Updated Phone (Optional)"
            className="px-3 py-2 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
          />
          <input
            type="text"
            value={branchContact}
            onChange={(e) => setBranchContact(e.target.value)}
            placeholder="Contact Acharya / Sevait"
            className="px-3 py-2 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
          />
          <input
            type="text"
            value={branchNotice}
            onChange={(e) => setBranchNotice(e.target.value)}
            placeholder="Branch Notice (Optional)"
            className="px-3 py-2 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
          />
          <button
            type="submit"
            className="py-2 px-4 rounded-lg text-sm font-semibold text-white"
            style={{ backgroundColor: 'var(--brand-indigo)' }}
          >
            Save Branch Update
          </button>
        </form>
        {branchSaved && <p className="mt-2 text-xs text-[#2E7D32]">{branchSaved}</p>}
      </section>

      {/* Immutable Audit Trail */}
      <section
        className="rounded-xl border p-6"
        style={{ backgroundColor: 'var(--bg-surface-sandstone)', borderColor: 'var(--brand-gold-hairline)' }}
      >
        <h2 className="font-serif-display text-2xl font-semibold text-[#16264C] mb-4">
          Live Prasadam Queue Board Control
        </h2>
        <form onSubmit={handleSaveQueueBoard} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            value={queueBatch}
            onChange={(e) => setQueueBatch(e.target.value)}
            placeholder="Now Serving Batch"
            className="px-3 py-2 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
          />
          <input
            type="text"
            value={queueRange}
            onChange={(e) => setQueueRange(e.target.value)}
            placeholder="Token Range"
            className="px-3 py-2 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
          />
          <input
            type="number"
            min={0}
            value={queueWait}
            onChange={(e) => setQueueWait(Number(e.target.value))}
            placeholder="Est. Wait (mins)"
            className="px-3 py-2 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
          />
          <input
            type="number"
            min={0}
            value={queuePlates}
            onChange={(e) => setQueuePlates(Number(e.target.value))}
            placeholder="Plates Served Today"
            className="px-3 py-2 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
          />
          <button
            type="submit"
            className="py-2 px-4 rounded-lg text-sm font-semibold text-white"
            style={{ backgroundColor: 'var(--brand-saffron)' }}
          >
            Update Live Board
          </button>
        </form>
        {queueSaved && <p className="mt-2 text-xs text-[#2E7D32]">Live Prasadam Queue Board updated.</p>}
      </section>

      {/* Mahaprasadam Delivery Dispatch Control */}
      <section
        className="rounded-xl border p-6"
        style={{ backgroundColor: 'var(--bg-card-elevated)', borderColor: 'var(--brand-gold-hairline)' }}
      >
        <h2 className="font-serif-display text-2xl font-semibold text-[#16264C] mb-4">
          Mahaprasadam Delivery Dispatch
        </h2>
        <form onSubmit={handleUpdateDelivery} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            value={dispatchCode}
            onChange={(e) => setDispatchCode(e.target.value.toUpperCase())}
            placeholder="Order Code (MHP-2026-XXXX)"
            className="px-3 py-2 rounded-lg border border-[#B88B3A]/40 bg-white text-sm font-mono uppercase"
          />
          <select
            value={dispatchStatus}
            onChange={(e) => setDispatchStatus(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
          >
            <option value="RECEIVED">RECEIVED</option>
            <option value="OFFERED_AT_ALTAR">OFFERED_AT_ALTAR</option>
            <option value="PACKED">PACKED</option>
            <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
            <option value="DELIVERED">DELIVERED</option>
          </select>
          <input
            type="text"
            value={dispatchNote}
            onChange={(e) => setDispatchNote(e.target.value)}
            placeholder="Courier / Dispatch Note"
            className="px-3 py-2 rounded-lg border border-[#B88B3A]/40 bg-white text-sm"
          />
          <button
            type="submit"
            className="py-2 px-4 rounded-lg text-sm font-semibold text-white"
            style={{ backgroundColor: 'var(--brand-indigo)' }}
          >
            Update Delivery Status
          </button>
        </form>
        {dispatchMessage && <p className="mt-2 text-xs text-[#2E7D32]">{dispatchMessage}</p>}
      </section>

      {/* Immutable Audit Trail */}
      <section
        className="rounded-xl border p-6"
        style={{ backgroundColor: 'var(--bg-card-elevated)', borderColor: 'var(--brand-gold-hairline)' }}
      >
        <h2 className="font-serif-display text-2xl font-semibold text-[#16264C] flex items-center gap-2 mb-4">
          <History className="w-5 h-5 text-[#B88B3A]" />
          Immutable Audit Trail
        </h2>
        {!data.auditLogs || data.auditLogs.length === 0 ? (
          <p className="text-sm text-[#5E5852]">No audit events recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead>
                <tr className="border-b text-[#5E5852]" style={{ borderColor: 'var(--brand-gold-hairline)' }}>
                  <th className="py-2 pr-4">Actor</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Resource</th>
                  <th className="py-2">Timestamp (UTC)</th>
                </tr>
              </thead>
              <tbody>
                {data.auditLogs.map((log) => (
                  <tr key={log.id} className="border-b" style={{ borderColor: 'var(--brand-gold-hairline)' }}>
                    <td className="py-2 pr-4 font-medium">{log.actor_email}</td>
                    <td className="py-2 pr-4">{log.actor_role}</td>
                    <td className="py-2 pr-4 font-mono">{log.action}</td>
                    <td className="py-2 pr-4">{log.target_resource}</td>
                    <td className="py-2 text-[#5E5852]">{log.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};
