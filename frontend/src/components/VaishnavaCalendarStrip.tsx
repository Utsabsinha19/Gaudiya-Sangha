import React from 'react';
import { Calendar, ArrowRight } from 'lucide-react';

const UTSAV_ITEMS = [
  {
    name: 'Sri Gaura Purnima',
    tithi: 'Phalguna Purnima • Appearance of Sri Chaitanya Mahaprabhu',
  },
  {
    name: 'Sri Janmashtami',
    tithi: 'Bhadra Krishna Ashtami • Midnight Abhishek & Kirtan',
  },
  {
    name: 'Sri Radhastami',
    tithi: 'Bhadra Shukla Ashtami • Appearance of Srimati Radharani',
  },
  {
    name: 'Kartik Damodara Vrata',
    tithi: 'Ashwin–Kartik Purnima • Month-long Deepa-Daan & Parikrama',
  },
] as const;

export const VaishnavaCalendarStrip: React.FC = () => {
  return (
    <section
      aria-label="Sacred Vaishnava Calendar"
      className="border-y py-8 sm:py-10"
      style={{
        backgroundColor: 'var(--bg-surface-sandstone)',
        borderColor: 'var(--brand-gold-hairline)',
      }}
    >
      <div className="sangha-container">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-3 shrink-0">
            <Calendar className="w-5 h-5 text-[#D96B27] mt-1 shrink-0" />
            <div>
              <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#B88B3A]">
                Sacred Vaishnava Calendar
              </span>
              <h3 className="font-serif-display text-2xl font-semibold text-[#16264C]">
                Upcoming Utsavs &amp; Observances
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 flex-1">
            {UTSAV_ITEMS.map((item) => (
              <div
                key={item.name}
                className="rounded-md bg-[#FDFBF7] border border-[#B88B3A]/30 px-3.5 py-2.5"
              >
                <p className="font-serif-display text-base font-semibold text-[#16264C]">
                  {item.name}
                </p>
                <p className="text-[11px] text-[#5E5852] mt-0.5 leading-snug">{item.tithi}</p>
              </div>
            ))}
          </div>

          <a
            href="#donate"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md text-xs font-semibold text-[#FDFBF7] bg-gradient-to-b from-[#DF7330] to-[#C85C1B] border-t border-[#F6B48B]/40 shadow-sm shrink-0 hover:brightness-105 transition-all"
          >
            Sponsor Festival Seva
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
};
