import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, HeartHandshake, Mail, MapPin, Phone, Users, X } from 'lucide-react';
import branchesData from '../data/branches.json';
import type { Branch } from '../types/sangha';
import { CenterArchArtwork } from './Motifs';
import { useLiveStatus } from '../context/LiveStatusContext';
import { calculateLiveAratiState } from '../utils/arati';
import { useScrollReveal } from '../hooks/useScrollReveal';

const PRIMARY_CENTERS = (branchesData.branches as Branch[]).filter((b) => b.isPrimaryCenter);
const ROMAN_INDICES = ['I', 'II', 'III', 'IV', 'V', 'VI'];

interface HolyCentersGridProps {
  onSelectCenterForSeva?: (branchName: string) => void;
}

export const HolyCentersGrid: React.FC<HolyCentersGridProps> = ({ onSelectCenterForSeva }) => {
  const { istMinutesOfDay, branchOverrides } = useLiveStatus();
  const { ref, revealed } = useScrollReveal();
  const [modalCenter, setModalCenter] = useState<Branch | null>(null);

  useEffect(() => {
    if (!modalCenter) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalCenter(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalCenter]);

  const handleOfferSeva = (center: Branch) => {
    onSelectCenterForSeva?.(center.name);
    setModalCenter(null);
    const donateEl = document.getElementById('donate');
    if (donateEl) {
      donateEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="holy-centers"
      ref={ref}
      className={`sangha-section sangha-container reveal-up ${revealed ? 'is-revealed' : ''}`}
    >
      <div
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12 pb-6 border-b"
        style={{ borderColor: 'var(--brand-gold-hairline)' }}
      >
        <div className="max-w-xl">
          <span className="text-xs font-semibold tracking-[0.22em] uppercase text-[#B88B3A]">
            Sacred Sanctuaries
          </span>
          <h2 className="mt-2 font-serif-display text-[clamp(1.85rem,3.6vw,2.65rem)] font-semibold text-[#16264C]">
            Six Primary Holy Centers
          </h2>
        </div>
        <p className="max-w-md text-sm text-[#5E5852]">
          Live IST-synchronized Arati windows and direct pilgrimage information across our
          foundational dhams and regional centers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
        {PRIMARY_CENTERS.map((center, index) => {
          const override = branchOverrides?.[center.slug];
          const displayPhone = override?.phone || center.phone;
          const arati = calculateLiveAratiState(istMinutesOfDay, center.aratiSchedule);
          const isDham = center.badge === 'Holy Dham';
          const mangala = center.aratiSchedule?.find((s) => s.name.includes('Mangala'));
          const sandhya = center.aratiSchedule?.find((s) => s.name.includes('Sandhya'));

          return (
            <article
              key={center.id}
              className="group border overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-sm"
              style={{
                backgroundColor: 'var(--bg-card-elevated)',
                borderColor: 'var(--brand-gold-hairline)',
              }}
            >
              <div>
                <div className="p-3.5 pb-0">
                  <CenterArchArtwork slug={center.slug} name={center.name} image={center.image} />
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-serif-display italic text-sm text-[#B88B3A] font-semibold">
                        {ROMAN_INDICES[index]}.
                      </span>
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide uppercase"
                        style={
                          isDham
                            ? {
                                backgroundColor: 'var(--brand-lotus-tint)',
                                color: '#8E3B46',
                              }
                            : {
                                backgroundColor: 'var(--bg-surface-sandstone)',
                                color: 'var(--text-secondary)',
                              }
                        }
                      >
                        {center.badge}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5852]">
                      <span
                        className="w-1.5 h-1.5 rounded-full animate-live-pulse"
                        style={{
                          backgroundColor: arati.isLive
                            ? 'var(--state-live-pulse)'
                            : 'var(--brand-gold)',
                        }}
                      />
                      {arati.label}
                    </span>
                  </div>

                  <h3 className="font-serif-display text-2xl font-semibold text-[#16264C]">
                    {center.name}
                  </h3>
                  <p className="text-sm font-medium text-[#B88B3A] mt-0.5">{center.subtitle}</p>
                  <p className="mt-2.5 text-sm text-[#5E5852] line-clamp-2 flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#B88B3A]" />
                    <span>{center.address}</span>
                  </p>

                  {(mangala || sandhya) && (
                    <div className="mt-3 pt-2.5 border-t border-[#B88B3A]/20 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5E5852]">
                      <Clock className="w-3.5 h-3.5 text-[#B88B3A] shrink-0" />
                      {mangala && <span>Mangala: {mangala.startIst}</span>}
                      {sandhya && <span>• Sandhya: {sandhya.startIst} IST</span>}
                    </div>
                  )}
                </div>
              </div>

              <div
                className="px-5 py-3.5 border-t flex flex-wrap items-center justify-between gap-2"
                style={{ borderColor: 'var(--brand-gold-hairline)' }}
              >
                <span className="text-xs text-[#5E5852]">{displayPhone}</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setModalCenter(center)}
                    className="inline-flex items-center gap-1 min-h-[36px] text-sm font-semibold text-[#16264C] hover:text-[#D96B27] transition-colors"
                  >
                    View Center
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {modalCenter && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F1B36]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${modalCenter.name} Center Details`}
          onClick={() => setModalCenter(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-[#FDFBF7] border border-[#B88B3A]/50 shadow-2xl animate-sacred-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#16264C] text-[#FDFBF7] flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#DFC286]">
                  {modalCenter.badge}
                </p>
                <h3 className="font-serif-display text-2xl font-semibold">
                  {modalCenter.name} — {modalCenter.subtitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalCenter(null)}
                aria-label="Close center details"
                className="min-w-[40px] min-h-[40px] rounded-md border border-[#B88B3A]/40 flex items-center justify-center hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {modalCenter.history && (
                <p className="text-sm text-[#2B2927] leading-relaxed">{modalCenter.history}</p>
              )}

              <div className="rounded-lg bg-[#F5EFE6] border border-[#B88B3A]/30 p-4 space-y-2 text-sm">
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#B88B3A] shrink-0 mt-0.5" />
                  <span>{modalCenter.address}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#B88B3A] shrink-0" />
                  <span>{modalCenter.contactPerson}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#B88B3A] shrink-0" />
                  <span>{branchOverrides?.[modalCenter.slug]?.phone || modalCenter.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#B88B3A] shrink-0" />
                  <span>{modalCenter.email}</span>
                </p>
              </div>

              {modalCenter.aratiSchedule && (
                <div>
                  <h4 className="font-serif-display text-lg font-semibold text-[#16264C] mb-2">
                    Daily Arati Schedule (IST)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {modalCenter.aratiSchedule.map((slot) => (
                      <div
                        key={slot.name}
                        className="flex justify-between px-3 py-2 rounded bg-[#FAF7F2] border border-[#B88B3A]/25"
                      >
                        <span className="font-medium text-[#16264C]">{slot.name}</span>
                        <span className="font-mono text-[#5E5852]">
                          {slot.startIst} – {slot.endIst}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#B88B3A]/25">
                <Link
                  to={`/centers/${modalCenter.slug}`}
                  className="text-xs font-semibold text-[#16264C] hover:underline"
                >
                  Open Full Center Portal →
                </Link>
                <button
                  type="button"
                  onClick={() => handleOfferSeva(modalCenter)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs font-semibold text-[#FDFBF7] bg-gradient-to-b from-[#DF7330] to-[#C85C1B] border-t border-[#F6B48B]/40 shadow-sm"
                >
                  <HeartHandshake className="w-4 h-4" />
                  Offer Seva to This Center
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
