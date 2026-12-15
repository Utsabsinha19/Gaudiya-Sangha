/**
 * Web Audio API Sacred Tanpura & Harmonium Harmony Synthesizer
 * Zero external audio dependencies — pure warm harmonic Sa-Pa-Sa-Ga drone + temple bell chime.
 */

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let activeNodes: AudioNode[] = [];
let playing = false;
const listeners = new Set<(isPlaying: boolean) => void>();

function notify() {
  listeners.forEach((cb) => cb(playing));
}

export function subscribeHarmonyState(cb: (isPlaying: boolean) => void): () => void {
  listeners.add(cb);
  cb(playing);
  return () => listeners.delete(cb);
}

export function isHarmonyPlaying(): boolean {
  return playing;
}

function playTempleBellChime(ctx: AudioContext, dest: AudioNode) {
  const bellFreqs = [554.37, 830.61, 1108.73]; // C#5, G#5, C#6
  const now = ctx.currentTime;
  bellFreqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const peak = 0.08 / (idx + 1);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 3.5);
  });
}

export function startDevotionalHarmony(): boolean {
  if (typeof window === 'undefined') return false;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return false;

  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }

  if (playing) return true;

  const now = audioCtx.currentTime;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(820, now);

  masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.09, now + 1.4);

  filter.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  // Sacred Tanpura / Harmonium Chord (C#3 Sa, G#3 Pa, C#4 Sa, E#4 Ga)
  const droneVoices: Array<{ freq: number; type: OscillatorType; level: number }> = [
    { freq: 138.59, type: 'triangle', level: 0.35 },
    { freq: 207.65, type: 'sine', level: 0.28 },
    { freq: 277.18, type: 'triangle', level: 0.22 },
    { freq: 349.23, type: 'sine', level: 0.14 },
  ];

  // Gentle LFO breath modulation
  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  lfo.frequency.setValueAtTime(0.16, now);
  lfoGain.gain.setValueAtTime(0.018, now);
  lfo.connect(lfoGain);
  lfoGain.connect(masterGain.gain);
  lfo.start(now);

  activeNodes = [lfo, lfoGain, filter, masterGain];

  droneVoices.forEach((voice) => {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const vGain = audioCtx.createGain();
    osc.type = voice.type;
    osc.frequency.setValueAtTime(voice.freq, now);
    vGain.gain.setValueAtTime(voice.level, now);

    osc.connect(vGain);
    vGain.connect(filter);
    osc.start(now);
    activeNodes.push(osc, vGain);
  });

  playTempleBellChime(audioCtx, audioCtx.destination);

  playing = true;
  notify();
  return true;
}

export function stopDevotionalHarmony(): void {
  if (!audioCtx || !masterGain || !playing) {
    playing = false;
    notify();
    return;
  }
  const now = audioCtx.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

  const nodesToStop = [...activeNodes];
  activeNodes = [];
  playing = false;
  notify();

  window.setTimeout(() => {
    nodesToStop.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    });
  }, 650);
}

export function toggleDevotionalHarmony(): boolean {
  if (playing) {
    stopDevotionalHarmony();
    return false;
  }
  return startDevotionalHarmony();
}
