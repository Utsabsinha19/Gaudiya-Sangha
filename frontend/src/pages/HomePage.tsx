import React, { useState } from 'react';
import { Calendar, BookOpen, Utensils } from 'lucide-react';
import { Hero } from '../components/Hero';
import { LotusDivider } from '../components/Motifs';
import { HolyCentersGrid } from '../components/HolyCentersGrid';
import { BranchDirectory } from '../components/BranchDirectory';
import { VaishnavaCalendarStrip } from '../components/VaishnavaCalendarStrip';
import { DonationGateway } from '../components/DonationGateway';
import { PrasadamQueueSection } from '../components/PrasadamQueueSection';
import { ContactForm } from '../components/ContactForm';
import { SacredVerseCard } from '../components/SacredVerseCard';
import { useScrollReveal } from '../hooks/useScrollReveal';

export const HomePage: React.FC = () => {
  const missionReveal = useScrollReveal();
  const festivalsReveal = useScrollReveal();
  const [selectedSevaBranch, setSelectedSevaBranch] = useState<string>('Mayapur (World HQ)');
  const [selectedFestivalName, setSelectedFestivalName] = useState<string>('');

  return (
    <main>
      <Hero />

      <section
        id="mission"
        ref={missionReveal.ref}
        className={`sangha-section sangha-container reveal-up ${
          missionReveal.revealed ? 'is-revealed' : ''
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-6 bg-[#B88B3A] shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-[0.22em] uppercase text-[#B88B3A]">
                Eternal Paramparā
              </span>
            </div>

            <h2 className="mt-2.5 font-serif-display text-[clamp(2rem,3.8vw,2.75rem)] font-semibold text-[#16264C] leading-tight">
              A Living Sanctuary of Devotion, Scholarship &amp; Service
            </h2>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#2B2927]">
              <span className="float-left font-serif-display text-[52px] leading-[0.82] pr-2.5 pt-1 text-[#16264C] font-semibold">
                R
              </span>
              ooted in the unbroken disciplic succession of Sri Chaitanya Mahaprabhu and the Six
              Goswamis of Vrindavan, International Gaudiya Sangha preserves daily deity worship,
              authentic Srimad Bhagavatam scholarship, and compassionate Anna Daan across 22 temples
              and ashrams.
            </p>

            <div className="mt-6 pt-4 border-t border-[#B88B3A]/25 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs tracking-wider uppercase text-[#5E5852]">
              <span>Daily Deity Worship</span>
              <span className="text-[#B88B3A]" aria-hidden="true">•</span>
              <span>Srimad Bhagavatam Study</span>
              <span className="text-[#B88B3A]" aria-hidden="true">•</span>
              <span>Sacred Anna Daan</span>
            </div>
          </div>

          <SacredVerseCard />
        </div>
      </section>

      <LotusDivider />

      <HolyCentersGrid onSelectCenterForSeva={setSelectedSevaBranch} />

      <LotusDivider />

      <BranchDirectory onSelectCenterForSeva={setSelectedSevaBranch} />

      <VaishnavaCalendarStrip onSelectFestivalSeva={setSelectedFestivalName} />

      <PrasadamQueueSection onSponsorPrasadam={setSelectedSevaBranch} />

      <DonationGateway
        selectedBranchName={selectedSevaBranch}
        selectedFestivalName={selectedFestivalName}
      />

      <section
        id="festivals"
        ref={festivalsReveal.ref}
        className={`sangha-section border-y reveal-up ${
          festivalsReveal.revealed ? 'is-revealed' : ''
        }`}
        style={{
          backgroundColor: 'var(--bg-surface-sandstone)',
          borderColor: 'var(--brand-gold-hairline)',
        }}
      >
        <div className="sangha-container">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="text-xs font-semibold tracking-widest uppercase text-[#B88B3A]">
              Sacred Calendar &amp; Outreach
            </span>
            <h2 className="mt-2 font-serif-display text-[clamp(1.85rem,3.6vw,2.5rem)] font-semibold text-[#16264C]">
              Activities &amp; Annual Festivals
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              className="border p-6"
              style={{
                backgroundColor: 'var(--bg-card-elevated)',
                borderColor: 'var(--brand-gold-hairline)',
              }}
            >
              <Calendar className="w-6 h-6 text-[#D96B27] mb-3" />
              <h3 className="font-serif-display text-2xl font-semibold text-[#16264C]">
                Janmashtami, Gaura Purnima &amp; Kartik
              </h3>
              <p className="mt-2 text-sm text-[#5E5852] leading-relaxed">
                Thousands of devotees gather across Mayapur, Vrindaban, and all 22 branches for
                continuous Harinam Sankirtan, Abhishek, and Midnight Arati.
              </p>
            </div>

            <div
              className="border p-6"
              style={{
                backgroundColor: 'var(--bg-card-elevated)',
                borderColor: 'var(--brand-gold-hairline)',
              }}
            >
              <Utensils className="w-6 h-6 text-[#D96B27] mb-3" />
              <h3 className="font-serif-display text-2xl font-semibold text-[#16264C]">
                Daily Anna Daan &amp; Prasadam
              </h3>
              <p className="mt-2 text-sm text-[#5E5852] leading-relaxed">
                Nutritious sanctified Prasadam served daily to pilgrims, sadhus, and local
                communities around our temple centers.
              </p>
            </div>

            <div
              className="border p-6"
              style={{
                backgroundColor: 'var(--bg-card-elevated)',
                borderColor: 'var(--brand-gold-hairline)',
              }}
            >
              <BookOpen className="w-6 h-6 text-[#D96B27] mb-3" />
              <h3 className="font-serif-display text-2xl font-semibold text-[#16264C]">
                Scriptural Study &amp; Publications
              </h3>
              <p className="mt-2 text-sm text-[#5E5852] leading-relaxed">
                Daily Bhagavad-gita and Srimad Bhagavatam discourses preserving authentic Gaudiya
                Vaishnava philosophy for future generations.
              </p>
            </div>
          </div>
        </div>
      </section>

      <ContactForm />
    </main>
  );
};
