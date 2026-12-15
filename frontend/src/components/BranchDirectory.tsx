import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Phone, ExternalLink, RotateCcw } from 'lucide-react';
import branchesData from '../data/branches.json';
import type { Branch, RegionFilter } from '../types/sangha';
import { useLiveStatus } from '../context/LiveStatusContext';

const ALL_BRANCHES = branchesData.branches as Branch[];

const REGIONS: { label: string; value: RegionFilter }[] = [
  { label: 'All (22)', value: 'All' },
  { label: 'West Bengal', value: 'West Bengal' },
  { label: 'Delhi NCR', value: 'Delhi NCR' },
  { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
  { label: 'Other Regions', value: 'Other Regions' },
];

export const BranchDirectory: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { branchOverrides } = useLiveStatus();

  const regionParam = (searchParams.get('region') as RegionFilter) || 'All';
  const queryParam = searchParams.get('q') || '';

  const activeRegion: RegionFilter = REGIONS.some((r) => r.value === regionParam)
    ? regionParam
    : 'All';

  const updateFilters = (nextRegion: RegionFilter, nextQuery: string) => {
    const next = new URLSearchParams();
    if (nextRegion !== 'All') next.set('region', nextRegion);
    if (nextQuery.trim()) next.set('q', nextQuery);
    setSearchParams(next, { replace: true });
  };

  const filteredBranches = useMemo(() => {
    const q = queryParam.trim().toLowerCase();
    return ALL_BRANCHES.filter((branch) => {
      const matchesRegion = activeRegion === 'All' || branch.region === activeRegion;
      if (!matchesRegion) return false;
      if (!q) return true;
      return (
        branch.name.toLowerCase().includes(q) ||
        branch.city.toLowerCase().includes(q) ||
        branch.state.toLowerCase().includes(q) ||
        branch.subtitle.toLowerCase().includes(q)
      );
    });
  }, [activeRegion, queryParam]);

  return (
    <section id="branches" className="sangha-container sangha-section">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs font-semibold tracking-widest uppercase text-[#B88B3A]">
          Global Sangha Network
        </span>
        <h2 className="mt-2 font-serif-display text-[clamp(2rem,4.5vw,3.125rem)] font-semibold text-[#16264C]">
          Complete 22-Branch Directory
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#5E5852]">
          Search by city, state, or branch name—links synchronize in real time for easy sharing.
        </p>
      </div>

      {/* Search & Region Filter Controls */}
      <div
        className="rounded-xl border p-4 sm:p-5 mb-8 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface-sandstone)',
          borderColor: 'var(--brand-gold-hairline)',
        }}
      >
        <div className="relative">
          <Search className="w-4 h-4 text-[#5E5852] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={queryParam}
            onChange={(e) => updateFilters(activeRegion, e.target.value)}
            placeholder="Search by City, State, or Branch Name (e.g., Mayapur, Vrindaban, Delhi)..."
            aria-label="Search 22 branches"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#B88B3A]/40 bg-white text-sm text-[#2B2927]"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by region">
          {REGIONS.map((r) => {
            const active = activeRegion === r.value;
            return (
              <button
                key={r.value}
                type="button"
                onClick={() => updateFilters(r.value, queryParam)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-[#16264C] text-[#FDFBF7] border-[#16264C]'
                    : 'bg-white text-[#2B2927] border-[#B88B3A]/40 hover:bg-[#FDFBF7]'
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {filteredBranches.length === 0 ? (
        <div
          className="rounded-xl border p-10 text-center animate-sacred-enter"
          style={{
            backgroundColor: 'var(--bg-surface-sandstone)',
            borderColor: 'var(--brand-gold-hairline)',
          }}
        >
          <p className="font-serif-display text-2xl text-[#16264C]">
            No branches match &ldquo;{queryParam}&rdquo;
          </p>
          <p className="text-sm text-[#5E5852] mt-1">
            Try clearing your search or switching back to all 22 branches.
          </p>
          <button
            type="button"
            onClick={() => updateFilters('All', '')}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--brand-saffron)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBranches.map((branch) => {
            const isDham = branch.badge === 'Holy Dham';
            const override = branchOverrides?.[branch.slug];
            const displayPhone = override?.phone || branch.phone;
            const displayContact = override?.contactPerson || branch.contactPerson;
            const branchIndex = ALL_BRANCHES.findIndex((b) => b.id === branch.id) + 1;
            const branchNum = String(branchIndex).padStart(2, '0');
            return (
              <article
                key={branch.id}
                className="rounded-xl border p-5 flex flex-col justify-between animate-sacred-enter"
                style={{
                  backgroundColor: 'var(--bg-card-elevated)',
                  borderColor: 'var(--brand-gold-hairline)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#B88B3A]">
                        {branchNum}
                      </span>
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                      style={
                        isDham
                          ? {
                              backgroundColor: 'var(--brand-lotus-tint)',
                              color: 'var(--brand-lotus-text)',
                            }
                          : {
                              backgroundColor: 'var(--bg-surface-sandstone)',
                              color: 'var(--text-primary)',
                            }
                      }
                    >
                      {branch.badge}
                    </span>
                    </div>
                    <span className="text-xs font-medium text-[#B88B3A]">{branch.region}</span>
                  </div>

                  <h2 className="font-serif-display text-2xl font-semibold text-[#16264C]">
                    {branch.name}
                  </h2>
                  <p className="text-xs font-medium text-[#5E5852] mt-0.5">{branch.subtitle}</p>

                  <p className="mt-3 text-sm text-[#2B2927] flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#B88B3A] shrink-0 mt-0.5" />
                    <span>{branch.address}</span>
                  </p>

                  <p className="mt-2 text-xs text-[#5E5852] flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#B88B3A] shrink-0" />
                    <span>
                      {displayContact} • {displayPhone}
                    </span>
                  </p>
                  {override?.festivalNotice && (
                    <p className="mt-2 text-xs px-2.5 py-1 rounded bg-[#F9ECEE] text-[#7D3C47] font-medium">
                      {override.festivalNotice}
                    </p>
                  )}
                </div>

                <div
                  className="mt-4 pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs font-semibold"
                  style={{ borderColor: 'var(--brand-gold-hairline)' }}
                >
                  <a
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#16264C] hover:text-[#D96B27]"
                  >
                    Get Directions
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {branch.isPrimaryCenter && (
                    <Link to={`/centers/${branch.slug}`} className="text-[#B88B3A] hover:underline">
                      Center Portal →
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
