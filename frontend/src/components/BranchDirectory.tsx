import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  MapPin,
  Phone,
  ExternalLink,
  RotateCcw,
  Share2,
  Check,
  ChevronDown,
  Clock,
  ArrowRight,
  Users,
} from 'lucide-react';
import branchesData from '../data/branches.json';
import type { Branch } from '../types/sangha';
import { useLiveStatus } from '../context/LiveStatusContext';
import { DEFAULT_ARATI_SCHEDULE, formatTime12h } from '../utils/arati';

const ALL_BRANCHES = branchesData.branches as Branch[];

type AtlasRegion = 'All' | 'West Bengal' | 'North India & Braj' | 'Other Regions' | 'International';

const REGION_PILLS: { label: string; value: AtlasRegion }[] = [
  { label: 'All (22)', value: 'All' },
  { label: 'West Bengal', value: 'West Bengal' },
  { label: 'North India & Braj', value: 'North India & Braj' },
  { label: 'Other Regions', value: 'Other Regions' },
  { label: 'International', value: 'International' },
];

function matchesRegion(branch: Branch, region: AtlasRegion): boolean {
  if (region === 'All') return true;
  if (region === 'West Bengal') return branch.region === 'West Bengal';
  if (region === 'North India & Braj') {
    return branch.region === 'Delhi NCR' || branch.region === 'Uttar Pradesh';
  }
  if (region === 'Other Regions') return branch.region === 'Other Regions';
  return false;
}

interface BranchDirectoryProps {
  onSelectCenterForSeva?: (branchName: string) => void;
}

export const BranchDirectory: React.FC<BranchDirectoryProps> = ({ onSelectCenterForSeva }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { branchOverrides } = useLiveStatus();

  const regionParam = (searchParams.get('region') as AtlasRegion) || 'All';
  const queryParam = searchParams.get('q') || '';
  const branchParam = searchParams.get('branch') || 'mayapur';

  const activeRegion: AtlasRegion = REGION_PILLS.some((r) => r.value === regionParam)
    ? regionParam
    : 'All';

  const [copied, setCopied] = useState(false);

  const updateUrlParams = (
    nextRegion: AtlasRegion,
    nextQuery: string,
    nextBranchSlug: string | null
  ) => {
    const next = new URLSearchParams();
    if (nextRegion !== 'All') next.set('region', nextRegion);
    if (nextQuery.trim()) next.set('q', nextQuery);
    if (nextBranchSlug) next.set('branch', nextBranchSlug);
    setSearchParams(next, { replace: true });
  };

  const filteredBranches = useMemo(() => {
    const q = queryParam.trim().toLowerCase();
    return ALL_BRANCHES.filter((branch) => {
      if (!matchesRegion(branch, activeRegion)) return false;
      if (!q) return true;
      return (
        branch.name.toLowerCase().includes(q) ||
        branch.city.toLowerCase().includes(q) ||
        branch.state.toLowerCase().includes(q) ||
        branch.subtitle.toLowerCase().includes(q) ||
        branch.contactPerson.toLowerCase().includes(q)
      );
    });
  }, [activeRegion, queryParam]);

  const selectedBranch = useMemo(() => {
    return (
      filteredBranches.find((b) => b.slug === branchParam) ||
      filteredBranches[0] ||
      ALL_BRANCHES[0]
    );
  }, [filteredBranches, branchParam]);

  const activeMapBranch = selectedBranch;
  const activeMapEmbedUrl =
    activeMapBranch?.mapsEmbedUrl ||
    `https://www.google.com/maps?q=${encodeURIComponent(
      `${activeMapBranch?.name}, ${activeMapBranch?.address}`
    )}&output=embed`;

  const handleShareFilter = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleOfferSeva = (branchName: string) => {
    onSelectCenterForSeva?.(branchName);
    const donateEl = document.getElementById('donate');
    if (donateEl) {
      donateEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="branches" className="sangha-container sangha-section">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center justify-center gap-3 mb-2.5">
          <span className="h-[1px] w-6 bg-[#B88B3A]" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-[0.22em] uppercase text-[#B88B3A]">
            Global Sangha Network
          </span>
          <span className="h-[1px] w-6 bg-[#B88B3A]" aria-hidden="true" />
        </div>
        <h2 className="font-serif-display text-[clamp(2rem,4.2vw,3rem)] font-semibold text-[#16264C]">
          Complete 22-Branch Directory
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-[#5E5852]">
          Explore our Sacred Pilgrimage Atlas—select any pin or ledger row for full Darshan
          details and direct directions.
        </p>
      </div>

      <div className="bg-[#F5EFE6] border border-[#B88B3A]/35 rounded-t-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#5E5852] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={queryParam}
            onChange={(e) => updateUrlParams(activeRegion, e.target.value, selectedBranch?.slug || null)}
            placeholder="Search city, state, or Acharya..."
            aria-label="Search 22 branches"
            className="w-full bg-[#FDFBF7] border border-[#B88B3A]/35 rounded-md pl-10 pr-4 py-2.5 text-sm text-[#2B2927] placeholder:text-[#5E5852]/65 focus:outline-none focus:border-[#16264C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by region">
            {REGION_PILLS.map((r) => {
              const active = activeRegion === r.value;
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => updateUrlParams(r.value, queryParam, selectedBranch?.slug || null)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#16264C] text-[#FDFBF7] border-[#16264C]'
                      : 'bg-[#FDFBF7] text-[#2B2927] border-[#B88B3A]/30 hover:border-[#B88B3A]'
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleShareFilter}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#B88B3A] hover:text-[#D96B27] transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#2E7D32]" />
                <span className="text-[#2E7D32]">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Filter</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 border-x border-b border-[#B88B3A]/35 rounded-b-xl overflow-hidden bg-[#FDFBF7]">
        <div className="lg:col-span-5 bg-[#F5EFE6]/70 border-b lg:border-b-0 lg:border-r border-[#B88B3A]/25 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-[0.18em] text-[#B88B3A]">
              Sacred Pilgrimage Atlas
            </span>
            <span className="font-mono text-[#5E5852]">{filteredBranches.length} / 22 Centers</span>
          </div>

          <div className="relative w-full h-72 sm:h-80 rounded-lg overflow-hidden border border-[#B88B3A]/35 bg-[#EFE7DA]">
            <iframe
              key={activeMapBranch?.slug}
              title={`${activeMapBranch?.name} Location Map`}
              src={activeMapEmbedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          {activeMapBranch && (
            <div className="bg-[#FDFBF7] border border-[#B88B3A]/30 rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B88B3A]">
                  {activeMapBranch.badge} • {activeMapBranch.state}
                </span>
                <a
                  href={activeMapBranch.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#16264C] hover:text-[#D96B27]"
                >
                  Open in Google Maps
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <h3 className="font-serif-display text-xl font-semibold text-[#16264C]">
                {activeMapBranch.name}
              </h3>
              <p className="text-xs text-[#5E5852]">
                {branchOverrides?.[activeMapBranch.slug]?.contactPerson ||
                  activeMapBranch.contactPerson}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-[#FDFBF7] divide-y divide-[#B88B3A]/20 max-h-[620px] overflow-y-auto">
          {filteredBranches.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="font-serif-display text-2xl text-[#16264C]">
                {activeRegion === 'International'
                  ? 'International Chapters Opening Soon'
                  : `No branches match "${queryParam}"`}
              </p>
              <p className="text-sm text-[#5E5852]">
                Reset filters to view all 22 Sangha branches across India.
              </p>
              <button
                type="button"
                onClick={() => updateUrlParams('All', '', 'mayapur')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold text-white bg-[#D96B27]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filters
              </button>
            </div>
          ) : (
            filteredBranches.map((branch) => {
              const branchIndex = ALL_BRANCHES.findIndex((b) => b.id === branch.id) + 1;
              const branchNum = String(branchIndex).padStart(2, '0');
              const isExpanded = selectedBranch?.slug === branch.slug;
              const isDham = branch.badge === 'Holy Dham';
              const override = branchOverrides?.[branch.slug];
              const displayPhone = override?.phone || branch.phone;
              const displayContact = override?.contactPerson || branch.contactPerson;
              const schedule = branch.aratiSchedule || DEFAULT_ARATI_SCHEDULE;
              const mangala = schedule.find((s) => s.name.includes('Mangala')) || schedule[0];
              const sandhya = schedule.find((s) => s.name.includes('Sandhya')) || schedule[schedule.length - 1];

              return (
                <div key={branch.id}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      updateUrlParams(activeRegion, queryParam, isExpanded ? null : branch.slug)
                    }
                    className="w-full text-left px-5 py-4 hover:bg-[#F5EFE6]/60 transition-colors cursor-pointer flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-mono text-[#B88B3A] shrink-0">
                        {branchNum}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-serif-display text-lg font-semibold text-[#16264C]">
                            {branch.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${
                              isDham
                                ? 'bg-[#F9ECEE] text-[#8E3B46]'
                                : 'bg-[#F5EFE6] text-[#5E5852]'
                            }`}
                          >
                            {branch.badge}
                          </span>
                        </div>
                        <p className="text-xs text-[#5E5852] truncate">{branch.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-[#B88B3A] hidden sm:inline">
                        {branch.state}
                      </span>
                      <a
                        href={branch.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Directions to ${branch.name}`}
                        onClick={(e) => e.stopPropagation()}
                        className="p-1.5 rounded hover:bg-[#F5EFE6] text-[#B88B3A]"
                      >
                        <MapPin className="w-4 h-4" />
                      </a>
                      <ChevronDown
                        className={`w-4 h-4 text-[#5E5852] transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-3 bg-[#F5EFE6]/45 border-t border-[#B88B3A]/15 space-y-3 text-xs sm:text-sm">
                      <p className="flex items-start gap-2 text-[#2B2927]">
                        <MapPin className="w-4 h-4 text-[#B88B3A] shrink-0 mt-0.5" />
                        <span>{branch.address}</span>
                      </p>

                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5E5852]">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#B88B3A]" />
                          {displayContact}
                        </span>
                        <a
                          href={`tel:${displayPhone.replace(/[^+\d]/g, '')}`}
                          className="inline-flex items-center gap-1.5 text-[#16264C] font-medium hover:underline"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#B88B3A]" />
                          {displayPhone}
                        </a>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#B88B3A]" />
                          {mangala.name}: {formatTime12h(mangala.startIst)} • {sandhya.name}:{' '}
                          {formatTime12h(sandhya.startIst)} IST
                        </span>
                      </div>

                      {override?.festivalNotice && (
                        <p className="text-xs px-2.5 py-1.5 rounded bg-[#F9ECEE] text-[#8E3B46] font-medium">
                          {override.festivalNotice}
                        </p>
                      )}

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#B88B3A]/15">
                        <a
                          href={branch.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#16264C] hover:text-[#D96B27]"
                        >
                          Get Directions
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleOfferSeva(branch.name)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#D96B27] hover:underline"
                        >
                          Offer Seva to This Center
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
