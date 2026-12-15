import type { AratiSlot } from '../types/sangha';

const DEFAULT_SCHEDULE: AratiSlot[] = [
  { name: 'Mangala Arati', startIst: '04:30', endIst: '05:15' },
  { name: 'Raj Bhoga Arati', startIst: '12:00', endIst: '12:30' },
  { name: 'Sandhya Arati', startIst: '18:30', endIst: '19:15' },
];

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Computes IST minutes-of-day from an authoritative UTC ISO timestamp
 * (avoiding misconfigured client device clocks).
 */
export function getIstMinutesOfDay(utcIso: string): number {
  const date = new Date(utcIso);
  const utcMinutes = date.getUTCHours() * 60 + date.getUTCMinutes();
  return (utcMinutes + 330) % 1440; // UTC+05:30
}

export interface LiveAratiState {
  isLive: boolean;
  label: string;
  currentSlotName?: string;
  nextSlotName: string;
  minutesUntilNext: number;
}

export function calculateLiveAratiState(
  istMinutesOfDay: number,
  schedule: AratiSlot[] = DEFAULT_SCHEDULE
): LiveAratiState {
  const sorted = [...schedule].sort((a, b) => toMinutes(a.startIst) - toMinutes(b.startIst));

  for (const slot of sorted) {
    const start = toMinutes(slot.startIst);
    const end = toMinutes(slot.endIst);
    if (istMinutesOfDay >= start && istMinutesOfDay <= end) {
      return {
        isLive: true,
        label: `${slot.name} Live Now`,
        currentSlotName: slot.name,
        nextSlotName: slot.name,
        minutesUntilNext: 0,
      };
    }
  }

  for (const slot of sorted) {
    const start = toMinutes(slot.startIst);
    if (start > istMinutesOfDay) {
      const diff = start - istMinutesOfDay;
      const hrs = Math.floor(diff / 60);
      const mins = diff % 60;
      const formatted = hrs > 0 ? `${hrs}h ${mins}m` : `${mins} mins`;
      return {
        isLive: false,
        label: `Next: ${slot.name} in ${formatted}`,
        nextSlotName: slot.name,
        minutesUntilNext: diff,
      };
    }
  }

  // Wrap around to tomorrow's first Arati
  const first = sorted[0];
  const diff = 1440 - istMinutesOfDay + toMinutes(first.startIst);
  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  return {
    isLive: false,
    label: `Next: ${first.name} in ${hrs}h ${mins}m`,
    nextSlotName: first.name,
    minutesUntilNext: diff,
  };
}
