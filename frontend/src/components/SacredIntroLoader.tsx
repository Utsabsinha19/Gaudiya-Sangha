import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { startDevotionalHarmony } from '../utils/devotionalAudio';

export const SacredIntroLoader: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(true);
  const [parting, setParting] = useState(false);

  const openCurtains = React.useCallback((withMusic: boolean) => {
    if (withMusic) {
      startDevotionalHarmony();
    }
    setParting(true);
    window.setTimeout(() => {
      setVisible(false);
    }, 820);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') openCurtains(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, openCurtains]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sanctum Darshan Entrance"
      className="fixed inset-0 z-50 pointer-events-auto overflow-hidden"
    >
      {/* Left Heritage Silk Curtain (Warm Ivory & Sandstone) */}
      <div
        className="absolute inset-y-0 left-0 w-1/2 transition-transform duration-[780ms]"
        style={{
          background: 'linear-gradient(135deg, #FDFBF7 0%, #F5EFE6 100%)',
          borderRight: parting ? '1px solid rgba(184, 139, 58, 0.55)' : 'none',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          transform: parting ? 'translateX(-100%)' : 'translateX(0)',
        }}
      />

      {/* Right Heritage Silk Curtain (Warm Ivory & Sandstone) */}
      <div
        className="absolute inset-y-0 right-0 w-1/2 transition-transform duration-[780ms]"
        style={{
          background: 'linear-gradient(225deg, #FDFBF7 0%, #F5EFE6 100%)',
          borderLeft: parting ? '1px solid rgba(184, 139, 58, 0.55)' : 'none',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          transform: parting ? 'translateX(100%)' : 'translateX(0)',
        }}
      />

      {/* Center 3D Transparent Emblem & Devoted Invocation (Zero Muddy Halo, Zero Seam) */}
      <div
        className={`relative z-10 h-full flex flex-col items-center justify-center px-6 text-center transition-opacity duration-300 ${
          parting ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div
          className="relative w-64 h-52 sm:w-80 sm:h-64 flex items-center justify-center mb-4 animate-logo-3d"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Subtle 3D Depth Shadow */}
          <img
            src="/images/logo.png"
            alt=""
            aria-hidden="true"
            className="absolute w-56 h-44 sm:w-72 sm:h-56 object-contain opacity-15 blur-[3px] pointer-events-none select-none"
            style={{
              transform: 'translateZ(-14px) translateY(10px)',
              filter: 'brightness(0.15)',
            }}
          />

          {/* Foreground Crystal-Clear Transparent Emblem */}
          <img
            src="/images/logo.png"
            alt="International Gaudiya Sangha 3D Emblem"
            className="relative w-56 h-44 sm:w-72 sm:h-56 object-contain select-none"
            style={{
              transform: 'translateZ(20px)',
              filter: 'drop-shadow(0 14px 24px rgba(22, 38, 76, 0.16))',
            }}
          />
        </div>

        <p className="text-[11px] sm:text-xs tracking-[0.26em] uppercase text-[#B88B3A] font-semibold">
          Śrī Śrī Rādhā Mādhava Vijayate
        </p>

        <h2 className="mt-2 font-serif-display text-[clamp(1.75rem,4vw,2.65rem)] font-semibold tracking-wide text-[#16264C]">
          International Gaudiya Sangha
        </h2>

        <p className="mt-2 font-serif-display italic text-[clamp(1rem,2.3vw,1.35rem)] text-[#7D3C47] max-w-lg">
          &ldquo;Hare Kṛṣṇa — Where Eternal Devotion Flows in Unconditional Love&rdquo;
        </p>

        <p className="mt-2 text-xs sm:text-sm text-[#5E5852] max-w-md">
          From Śrī Dhāma Māyāpur to Śrī Vṛndāvana Dhāma • 22 Sacred Branches
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={() => openCurtains(true)}
            className="min-h-[46px] px-7 py-2.5 inline-flex items-center justify-center gap-2.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#FDFBF7] shadow-md transition-transform hover:scale-[1.02]"
            style={{ backgroundColor: 'var(--brand-saffron)' }}
          >
            <Volume2 className="w-4 h-4" />
            Enter Sanctum with Sacred Harmony
          </button>

          <button
            type="button"
            onClick={() => openCurtains(false)}
            className="min-h-[44px] px-5 py-2 text-[11px] tracking-[0.18em] uppercase text-[#16264C] border border-[#B88B3A]/60 hover:bg-[#16264C]/5 transition-colors"
          >
            Enter Quietly
          </button>
        </div>
      </div>
    </div>
  );
};
