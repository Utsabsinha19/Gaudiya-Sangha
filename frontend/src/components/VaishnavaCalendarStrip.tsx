import React from 'react';
import { Calendar, ArrowRight } from 'lucide-react';

const UTSAV_ITEMS = [
  {
    name: 'Sri Gaura Purnima',
    tithi: 'Phalguna Purnima',
    description: 'Appearance of Sri Chaitanya Mahaprabhu • Grand Abhishekam & Maha-Sankirtan',
  },
  {
    name: 'Sri Janmashtami',
    tithi: 'Bhadra Krishna Ashtami',
    description: 'Appearance of Lord Sri Krishna • Midnight Mahabhishekam & Anukalpa Seva',
  },
  {
    name: 'Sri Radhastami',
    tithi: 'Bhadra Shukla Ashtami',
    description: 'Appearance of Srimati Radharani • Noon Abhishek & Pushpa Alankara',
  },
  {
    name: 'Kartik Damodara Vrata',
    tithi: 'Ashwin–Kartik Purnima',
    description: 'Sacred Month of Damodara • Daily Deepa-Daan & Braj Mandala Parikrama',
  },
] as const;

interface VaishnavaCalendarStripProps {
  onSelectFestivalSeva?: (festivalName: string) => void;
}

export const VaishnavaCalendarStrip: React.FC<VaishnavaCalendarStripProps> = ({
  onSelectFestivalSeva,
}) => {
  const handleSelectFestival = (festivalName: string) => {
    onSelectFestivalSeva?.(festivalName);
    const donateEl = document.getElementById('donate');
    if (donateEl) {
      donateEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      aria-label="Sacred Vaishnava Calendar"
      className="bg-[#F5EFE6] border-y border-[#B88B3A]/25 py-12 lg:py-16"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Calendar className="w-4 h-4 text-[#B88B3A] shrink-0" />
              <span className="text-xs tracking-[0.2em] uppercase text-[#B88B3A] font-medium">
                Sacred Vaishnava Calendar
              </span>
            </div>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#16264C]">
              Upcoming Utsavs &amp; Observances
            </h2>
          </div>

          <button
            type="button"
            onClick={() => handleSelectFestival('Annual Festival Sponsorship')}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-gradient-to-b from-[#DF7330] to-[#C85C1B] text-[#FDFBF7] text-sm font-medium border-t border-[#F6B48B]/40 shadow-sm hover:brightness-105 transition-all"
          >
            Sponsor Festival Seva
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {UTSAV_ITEMS.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => handleSelectFestival(item.name)}
              className="group text-left bg-[#FDFBF7] rounded-lg p-5 border border-[#B88B3A]/30 hover:border-[#B88B3A] hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <span className="inline-block self-start px-2.5 py-0.5 rounded bg-[#F9ECEE] text-[#8E3B46] text-[11px] font-medium tracking-wide mb-3">
                  {item.tithi}
                </span>
                <h3 className="font-serif-display text-lg font-semibold text-[#16264C] whitespace-nowrap">
                  {item.name}
                </h3>
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#5E5852] mt-1.5">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#B88B3A]/15 flex items-center justify-between text-xs font-medium text-[#B88B3A] group-hover:text-[#D96B27] transition-colors w-full">
                <span>Offer Utsav Seva</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
