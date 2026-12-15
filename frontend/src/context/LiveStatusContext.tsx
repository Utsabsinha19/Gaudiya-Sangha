import React, { createContext, useContext, useEffect, useState } from 'react';
import type { LiveStatusResponse } from '../types/sangha';
import { getIstMinutesOfDay } from '../utils/arati';

function buildFallbackStatus(): LiveStatusResponse {
  const now = new Date();
  const istMinutesOfDay = getIstMinutesOfDay(now.toISOString());
  const istDate = new Date(now.getTime() + 330 * 60 * 1000);
  const h24 = istDate.getUTCHours();
  const m = istDate.getUTCMinutes().toString().padStart(2, '0');
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;

  return {
    serverUtc: now.toISOString(),
    istTimeFormatted: `${h12}:${m} ${period} IST`,
    istMinutesOfDay,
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

const LiveStatusContext = createContext<LiveStatusResponse>(buildFallbackStatus());

export const LiveStatusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<LiveStatusResponse>(buildFallbackStatus);

  useEffect(() => {
    let active = true;

    const syncStatus = async () => {
      try {
        const res = await fetch('/api/live-status', { headers: { Accept: 'application/json' } });
        if (!res.ok) return;
        const data = (await res.json()) as LiveStatusResponse;
        if (active && data.serverUtc) {
          setStatus(data);
        }
      } catch {
        // Fallback to local UTC->IST computation when offline/static
      }
    };

    syncStatus();
    const interval = window.setInterval(syncStatus, 30_000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return <LiveStatusContext.Provider value={status}>{children}</LiveStatusContext.Provider>;
};

export function useLiveStatus(): LiveStatusResponse {
  return useContext(LiveStatusContext);
}
