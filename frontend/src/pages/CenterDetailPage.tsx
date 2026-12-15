import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Phone, Mail, Users } from 'lucide-react';
import branchesData from '../data/branches.json';
import type { Branch } from '../types/sangha';
import { CenterArchArtwork } from '../components/Motifs';
import { useLiveStatus } from '../context/LiveStatusContext';
import { calculateLiveAratiState } from '../utils/arati';

const ALL_BRANCHES = branchesData.branches as Branch[];

export const CenterDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { istMinutesOfDay, istTimeFormatted, branchOverrides } = useLiveStatus();

  const center = ALL_BRANCHES.find((b) => b.slug === slug);

  if (!center) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif-display text-3xl text-[#16264C]">Center Not Found</h1>
        <p className="mt-2 text-sm text-[#5E5852]">
          The requested Sangha center could not be located.
        </p>
        <Link
          to="/branches"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold text-white"
          style={{ backgroundColor: 'var(--brand-saffron)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          Browse All 22 Branches
        </Link>
      </main>
    );
  }

  const override = branchOverrides?.[center.slug];
  const displayPhone = override?.phone || center.phone;
  const arati = calculateLiveAratiState(istMinutesOfDay, center.aratiSchedule);
  const isDham = center.badge === 'Holy Dham';

  return (
    <main className="sangha-container sangha-section animate-sacred-enter">
      <Link
        to="/#holy-centers"
        className="inline-flex items-center gap-2 min-h-[40px] text-sm font-semibold text-[#16264C] hover:text-[#D96B27] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Holy Centers
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        <div className="lg:col-span-5">
          <CenterArchArtwork slug={center.slug} name={center.name} image={center.image} />
          <div
            className="mt-5 rounded-xl border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface-sandstone)',
              borderColor: 'var(--brand-gold-hairline)',
            }}
          >
            <div className="flex items-center justify-between">
              <span
                className="px-3 py-0.5 rounded-full text-xs font-semibold"
                style={
                  isDham
                    ? { backgroundColor: 'var(--brand-lotus-tint)', color: 'var(--brand-lotus-text)' }
                    : { backgroundColor: '#fff', color: 'var(--text-primary)' }
                }
              >
                {center.badge}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16264C]">
                <span
                  className="w-2 h-2 rounded-full animate-live-pulse"
                  style={{
                    backgroundColor: arati.isLive ? 'var(--state-live-pulse)' : 'var(--brand-gold)',
                  }}
                />
                {arati.label}
              </span>
            </div>

            <div className="text-xs text-[#5E5852]">Authoritative Temple Clock: {istTimeFormatted}</div>

            <div className="pt-2 border-t space-y-2 text-sm" style={{ borderColor: 'var(--brand-gold-hairline)' }}>
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#B88B3A] shrink-0 mt-0.5" />
                <span>{center.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#B88B3A] shrink-0" />
                <span>{displayPhone}</span>
              </p>
              {override?.festivalNotice && (
                <p className="text-xs px-2.5 py-1.5 rounded bg-[#F9ECEE] text-[#7D3C47] font-medium">
                  {override.festivalNotice}
                </p>
              )}
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#B88B3A] shrink-0" />
                <span>{center.email}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div>
            <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[#16264C]">
              {center.name}
            </h1>
            <p className="text-lg font-medium text-[#B88B3A] mt-1">{center.subtitle}</p>
            {center.history && (
              <p className="mt-4 text-base leading-relaxed text-[#2B2927]">{center.history}</p>
            )}
          </div>

          {center.aratiSchedule && (
            <div
              className="rounded-xl border p-5"
              style={{
                backgroundColor: 'var(--bg-card-elevated)',
                borderColor: 'var(--brand-gold-hairline)',
              }}
            >
              <h2 className="font-serif-display text-2xl font-semibold text-[#16264C] flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-[#B88B3A]" />
                Daily Arati Schedule (IST)
              </h2>
              <div className="divide-y" style={{ borderColor: 'var(--brand-gold-hairline)' }}>
                {center.aratiSchedule.map((slot) => (
                  <div key={slot.name} className="py-2.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-[#16264C]">{slot.name}</span>
                    <span className="font-mono text-xs text-[#5E5852]">
                      {slot.startIst} – {slot.endIst} IST
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {center.acharyas && center.acharyas.length > 0 && (
            <div
              className="rounded-xl border p-5"
              style={{
                backgroundColor: 'var(--bg-card-elevated)',
                borderColor: 'var(--brand-gold-hairline)',
              }}
            >
              <h2 className="font-serif-display text-2xl font-semibold text-[#16264C] flex items-center gap-2 mb-3">
                <Users className="w-5 h-5 text-[#B88B3A]" />
                Resident Acharyas &amp; Sevaites
              </h2>
              <ul className="space-y-1.5 text-sm text-[#2B2927]">
                {center.acharyas.map((a) => (
                  <li key={a}>• {a}</li>
                ))}
              </ul>
            </div>
          )}

          {center.mapsEmbedUrl && (
            <div
              className="rounded-xl border overflow-hidden h-64"
              style={{ borderColor: 'var(--brand-gold-hairline)' }}
            >
              <iframe
                title={`${center.name} Location Map`}
                src={center.mapsEmbedUrl}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
