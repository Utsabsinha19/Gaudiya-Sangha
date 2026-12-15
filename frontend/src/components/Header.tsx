import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, HeartHandshake, Volume2, VolumeX } from 'lucide-react';
import { GoldenLotusEmblem } from './Motifs';
import { useLiveStatus } from '../context/LiveStatusContext';
import { calculateLiveAratiState } from '../utils/arati';
import { subscribeHarmonyState, toggleDevotionalHarmony } from '../utils/devotionalAudio';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Our Mission', to: '/#mission' },
  { label: '22 Branches', to: '/branches' },
  { label: 'Holy Centers', to: '/#holy-centers' },
  { label: 'Activities & Festivals', to: '/#festivals' },
  { label: 'Contact', to: '/#contact' },
];

export const Header: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [harmonyOn, setHarmonyOn] = useState(false);
  const { istMinutesOfDay, istTimeFormatted, festivalBanner } = useLiveStatus();
  const arati = calculateLiveAratiState(istMinutesOfDay);
  const location = useLocation();

  React.useEffect(() => {
    return subscribeHarmonyState(setHarmonyOn);
  }, []);

  React.useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setScrollProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <>
      <div
        className="w-full border-b text-[11px] sm:text-xs py-2"
        style={{
          backgroundColor: 'var(--bg-surface-sandstone)',
          borderColor: 'var(--brand-gold-hairline)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2">
          <p className="font-medium tracking-wide">
            Sri Sri Radha Madhava Seva • International Gaudiya Sangha • 22 Branches • Registered Charitable Trust
          </p>
          <div className="flex items-center gap-2 font-medium" style={{ color: 'var(--brand-indigo)' }}>
            {festivalBanner?.active ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F9ECEE] text-[#7D3C47] border border-[#E8B4BC]">
                <span
                  className="w-1.5 h-1.5 rounded-full animate-live-pulse"
                  style={{ backgroundColor: 'var(--state-live-pulse)' }}
                />
                {festivalBanner.title}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-1.5 h-1.5 rounded-full animate-live-pulse"
                  style={{
                    backgroundColor: arati.isLive ? 'var(--state-live-pulse)' : 'var(--brand-gold)',
                  }}
                />
                <span>{arati.label}</span>
                <span className="text-[11px] opacity-75">({istTimeFormatted})</span>
              </span>
            )}
          </div>
        </div>
      </div>

      <header
        className="sticky top-0 z-40 w-full shadow-sm border-b relative"
        style={{
          backgroundColor: 'var(--brand-indigo)',
          borderColor: 'var(--brand-gold-hairline)',
          color: 'var(--text-on-dark)',
        }}
      >
        <div
          className="absolute bottom-0 left-0 h-[2px] w-full origin-left pointer-events-none"
          style={{
            backgroundColor: '#E6C27A',
            transform: `scaleX(${scrollProgress})`,
          }}
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <GoldenLotusEmblem />
            <div className="leading-tight">
              <span className="block font-serif-display text-sm sm:text-base xl:text-lg font-semibold tracking-[0.14em] leading-tight uppercase text-[#FDFBF7] whitespace-nowrap">
                International Gaudiya Sangha
              </span>
              <span className="block text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#DFC286] font-medium">
                gaudiyasangha.org
              </span>
            </div>
          </Link>

          <nav className="hidden xl:flex items-center gap-6 text-sm font-medium" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.to === '/branches'
                  ? location.pathname === '/branches'
                  : item.to === '/' && location.pathname === '/' && !location.hash;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`transition-colors whitespace-nowrap ${
                    isActive ? 'text-[#DFC286] font-semibold' : 'text-[#FDFBF7]/85 hover:text-[#DFC286]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => toggleDevotionalHarmony()}
              title={harmonyOn ? 'Pause Sacred Harmony' : 'Play Sacred Harmony'}
              aria-label={harmonyOn ? 'Pause Sacred Harmony' : 'Play Sacred Harmony'}
              className="hidden sm:inline-flex min-w-[40px] min-h-[40px] px-2.5 items-center justify-center gap-1.5 rounded-md border text-xs font-medium transition-colors hover:bg-white/10"
              style={{
                borderColor: 'var(--brand-gold-hairline)',
                color: harmonyOn ? '#DFC286' : '#FDFBF7',
              }}
            >
              {harmonyOn ? <Volume2 className="w-4 h-4 text-[#DFC286]" /> : <VolumeX className="w-4 h-4 opacity-75" />}
            </button>

            <Link
              to="/#donate"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs xl:text-sm font-semibold text-[#FDFBF7] transition-colors shadow-sm whitespace-nowrap"
              style={{ backgroundColor: 'var(--brand-saffron)' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--brand-saffron-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'var(--brand-saffron)')}
            >
              <HeartHandshake className="w-4 h-4" />
              <span className="hidden md:inline">Offer Seva / Donate</span>
              <span className="md:hidden">Donate</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="xl:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md border border-[#B88B3A]/40 text-[#FDFBF7]"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            className="xl:hidden border-t px-4 py-4 space-y-1.5 max-h-[calc(100vh-110px)] overflow-y-auto"
            style={{
              backgroundColor: 'var(--brand-indigo-muted)',
              borderColor: 'var(--brand-gold-hairline)',
            }}
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="flex items-center min-h-[44px] px-3 rounded text-sm text-[#FDFBF7] hover:bg-[#16264C]"
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => toggleDevotionalHarmony()}
              className="w-full flex items-center gap-2 min-h-[44px] px-3 rounded text-sm text-[#DFC286] hover:bg-[#16264C]"
            >
              {harmonyOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {harmonyOn ? 'Pause Sacred Harmony' : 'Play Sacred Harmony'}
            </button>
            <Link
              to="/#donate"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center min-h-[44px] px-4 rounded-md text-sm font-semibold text-[#FDFBF7] mt-2"
              style={{ backgroundColor: 'var(--brand-saffron)' }}
            >
              Offer Seva / Donate
            </Link>
          </div>
        )}
      </header>

      <div
        className="sm:hidden fixed bottom-0 inset-x-0 z-40 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] border-t flex items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--brand-indigo)',
          borderColor: 'var(--brand-gold-hairline)',
        }}
      >
        <div className="text-xs text-[#FDFBF7]/90 leading-tight min-w-0">
          <span className="block font-semibold truncate">Sri Radha Madhava Seva</span>
          <span className="text-[11px] text-[#B88B3A] block truncate">80G Tax Exempt • Instant Receipt</span>
        </div>
        <Link
          to="/#donate"
          className="px-4 min-h-[40px] inline-flex items-center justify-center rounded-full text-xs font-semibold text-[#FDFBF7] shrink-0"
          style={{ backgroundColor: 'var(--brand-saffron)' }}
        >
          Donate Seva
        </Link>
      </div>
    </>
  );
};
