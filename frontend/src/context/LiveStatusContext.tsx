import React, { createContext, useContext, useEffect, useState } from 'react';
import type { LiveStatusResponse } from '../types/sangha';
import { formatIstClock, getIstMinutesOfDay } from '../utils/arati';

function buildInitialStatus(): LiveStatusResponse {
  const now = new Date();
  return {
    serverUtc: now.toISOString(),
    istTimeFormatted: formatIstClock(now),
    istMinutesOfDay: getIstMinutesOfDay(now),
    fcraActive: false,
    festivalBanner: null,
    wireDetails: {
      bankName: 'State Bank of India (Mayapur Branch)',
      accountName: 'International Gaudiya Sangha',
      ifsc: 'SBIN0000000',
      inquiryEmail: 'seva@gaudiyasangha.org',
    },
  };
}

const LiveStatusContext = createContext<LiveStatusResponse>(buildInitialStatus());

export const LiveStatusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<LiveStatusResponse>(buildInitialStatus);

  useEffect(() => {
    let active = true;

    const tick = () => {
      const now = new Date();
      setStatus((prev) => ({
        ...prev,
        serverUtc: now.toISOString(),
        istTimeFormatted: formatIstClock(now),
        istMinutesOfDay: getIstMinutesOfDay(now),
      }));
    };

    const syncRemote = async () => {
      try {
        const res = await fetch('/api/live-status', { headers: { Accept: 'application/json' } });
        if (!res.ok) return;
        const data = (await res.json()) as LiveStatusResponse;
        if (!active) return;
        const now = new Date();
        setStatus((prev) => ({
          ...prev,
          fcraActive: data.fcraActive,
          branchOverrides: data.branchOverrides,
          festivalBanner: data.festivalBanner,
          wireDetails: data.wireDetails || prev.wireDetails,
          serverUtc: now.toISOString(),
          istTimeFormatted: formatIstClock(now),
          istMinutesOfDay: getIstMinutesOfDay(now),
        }));
      } catch {
        // Continue with real-time local UTC->IST clock
      }
    };

    tick();
    syncRemote();
    const secondTimer = window.setInterval(tick, 1000);
    const remoteTimer = window.setInterval(syncRemote, 30_000);
    return () => {
      active = false;
      window.clearInterval(secondTimer);
      window.clearInterval(remoteTimer);
    };
  }, []);

  return <LiveStatusContext.Provider value={status}>{children}</LiveStatusContext.Provider>;
};

export function useLiveStatus(): LiveStatusResponse {
  return useContext(LiveStatusContext);
}
