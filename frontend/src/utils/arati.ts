import type { AratiSlot } from '../types/sangha';

export const DEFAULT_ARATI_SCHEDULE: AratiSlot[] = [
  { name: 'Mangala Arati', startIst: '04:30', endIst: '05:15' },
  { name: 'Raj Bhoga Arati', startIst: '12:00', endIst: '12:30' },
  { name: 'Sandhya Arati', startIst: '18:30', endIst: '19:15' },
];

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function formatTime12h(hhmm: string): string {
  const [h24, m] = hhmm.split(':').map(Number);
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

function formatDuration(totalMinutes: number): string {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs <= 0) return `${mins} mins`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function getIstMinutesOfDay(dateOrIso: Date | string): number {
  const date = typeof dateOrIso === 'string' ? new Date(dateOrIso) : dateOrIso;
  const utcMinutes = date.getUTCHours() * 60 + date.getUTCMinutes();
  return (utcMinutes + 330) % 1440;
}

export function formatIstClock(date: Date = new Date()): string {
  const ist = new Date(date.getTime() + 330 * 60 * 1000);
  const h24 = ist.getUTCHours();
  const m = String(ist.getUTCMinutes()).padStart(2, '0');
  const s = String(ist.getUTCSeconds()).padStart(2, '0');
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m}:${s} ${period} IST`;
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
  schedule: AratiSlot[] = DEFAULT_ARATI_SCHEDULE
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
      return {
        isLive: false,
        label: `Next: ${slot.name} in ${formatDuration(diff)}`,
        nextSlotName: slot.name,
        minutesUntilNext: diff,
      };
    }
  }

  const first = sorted[0];
  const diff = 1440 - istMinutesOfDay + toMinutes(first.startIst);
  return {
    isLive: false,
    label: `Next: ${first.name} in ${formatDuration(diff)}`,
    nextSlotName: first.name,
    minutesUntilNext: diff,
  };
}
