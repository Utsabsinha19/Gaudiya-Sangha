import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { useLiveStatus } from '../context/LiveStatusContext';
import { calculateLiveAratiState } from '../utils/arati';

const HERO_SLIDES = [
  {
    id: 'mayapur',
    title: 'Sri Dham Mayapur',
    subtitle: 'World Headquarters • Navadvipa',
    image: '/images/centers/mayapur.jpg',
  },
  {
    id: 'vrindaban',
    title: 'Sri Vrindaban Dham',
    subtitle: 'Sacred Yamuna Ghat • Braj',
    image: '/images/centers/vrindaban.jpg',
  },
] as const;

export const Hero: React.FC = () => {
  const { istMinutesOfDay, istTimeFormatted } = useLiveStatus();
  const arati = calculateLiveAratiState(istMinutesOfDay);
  const [activeSlide, setActiveSlide] = useState(0);

  const slide = HERO_SLIDES[activeSlide];

  return (
    <section
      className="relative overflow-hidden py-[clamp(3.25rem,7vw,6.25rem)] bg-[#132244] text-[#FDFBF7]"
    >
      <img
        src="/images/hero-sanctuary.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-15 mix-blend-luminosity pointer-events-none"
      />

      <div
        className="absolute inset-0 bg-gradient-to-r from-[#111E3D] via-[#132244]/92 to-[#132244]/75 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative sangha-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-7 text-left space-y-6">
          <div className="flex items-center gap-3">
            <span className="h-[1px] w-7 bg-[#B88B3A] shrink-0" aria-hidden="true" />
            <p className="tracking-[0.22em] text-[11px] sm:text-xs uppercase text-[#DFC286] font-semibold">
              Sri Chaitanya Mahaprabhu&apos;s Sacred Mission
            </p>
          </div>

          <h1 className="font-serif-display text-[clamp(2.35rem,5.2vw,4.25rem)] font-semibold tracking-tight leading-[1.06] text-[#FDFBF7]">
            International
            <span className="block italic font-normal text-[#DFC286]">
              Gaudiya Sangha
            </span>
          </h1>

          <p className="font-serif-display text-[clamp(1.15rem,2.2vw,1.55rem)] text-[#F5EFE6]/95">
            Preserving Eternal Devotion Across 22 Branches Worldwide
          </p>

          <p className="max-w-[48ch] text-[clamp(0.95rem,1.35vw,1.0625rem)] text-[#FDFBF7]/75 font-light leading-relaxed">
            A living continuum of spiritual scholarship, daily deity worship, and sacred
            Prasadam service—anchoring devotees from Sri Dham Mayapur to Sri Vrindaban Dham.
          </p>

          <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
            <a
              href="#donate"
              className="group w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-md bg-gradient-to-b from-[#DF7330] to-[#C85C1B] border-t border-[#F6B48B]/40 text-sm font-semibold tracking-wide text-[#FDFBF7] shadow-lg transition-all hover:brightness-105"
            >
              Support Our Mission
              <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </a>

            <Link
              to="/branches"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-md bg-[#16264C]/60 border border-[#B88B3A]/45 hover:border-[#DFC286] hover:bg-[#B88B3A]/10 text-sm font-medium tracking-wide text-[#FDFBF7] transition-colors"
            >
              <MapPin className="w-4 h-4 text-[#DFC286] shrink-0" />
              Explore All 22 Branches
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 relative max-w-md mx-auto lg:max-w-none w-full">
          <div
            className="absolute -inset-8 rounded-full blur-3xl pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(232,180,188,0.14) 0%, rgba(184,139,58,0.06) 50%, transparent 75%)',
            }}
            aria-hidden="true"
          />

          <div className="relative rounded-lg bg-[#0F1B36]/90 p-3.5 border border-[#B88B3A]/45 shadow-2xl shadow-black/40 backdrop-blur-sm">
            <div className="relative aspect-[4/3.6] overflow-hidden rounded-t-[140px] rounded-b-md border border-[#B88B3A]/30">
              <img
                key={slide.id}
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover object-center transition-opacity duration-500"
              />

              <div
                className="absolute inset-0 bg-gradient-to-t from-[#0F1B36]/85 via-transparent to-transparent pointer-events-none"
                aria-hidden="true"
              />

              <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-serif-display text-lg sm:text-xl font-semibold text-[#FDFBF7] leading-tight truncate">
                    {slide.title}
                  </p>
                  <p className="text-[11px] tracking-wider uppercase text-[#DFC286] truncate">
                    {slide.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 pb-0.5" role="tablist" aria-label="Sanctuary Highlights">
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={activeSlide === idx}
                      aria-label={s.title}
                      onClick={() => setActiveSlide(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        activeSlide === idx
                          ? 'w-6 bg-[#DFC286]'
                          : 'w-2.5 bg-[#DFC286]/35 hover:bg-[#DFC286]/70'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 px-1.5 border-t border-[#B88B3A]/25 flex flex-wrap items-center justify-between gap-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D96B27] animate-pulse shrink-0" />
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#DFC286] font-semibold">
                    Live Sanctum Clock
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-[#FDFBF7]/90 truncate">
                  {arati.label}
                </p>
              </div>

              <span className="px-2.5 py-1 rounded bg-[#16264C] border border-[#B88B3A]/30 font-mono text-[11px] text-[#DFC286] shrink-0">
                {istTimeFormatted}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
