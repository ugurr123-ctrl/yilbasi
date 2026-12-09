import { Language } from '../types';
import { getLanguageMeta } from '../i18n/languages';

let sharedCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!sharedCtx || sharedCtx.state === 'closed') {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playSoftTick(high = false): void {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(high ? 880 : 520, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.13);
  } catch {
    // Ignore audio context restriction
  }
}

export function playShutterSound(): void {
  try {
    const ctx = getAudioContext();
    const bufferSize = ctx.sampleRate * 0.06;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    const gain = ctx.createGain();
    gain.gain.value = 0.22;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  } catch {
    // Ignore
  }
}

export function playMidnightChime(): void {
  try {
    const ctx = getAudioContext();
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = ctx.currentTime + idx * 0.11;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.65);
    });
  } catch {
    // Ignore
  }
}

export function speakCountdownNumber(num: number, lang: Language): void {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(num));
    utter.lang = getLanguageMeta(lang).locale;
    utter.rate = 1.05;
    utter.volume = 0.9;
    window.speechSynthesis.speak(utter);
  } catch {
    // Speech synthesis unavailable
  }
}

export function speakWelcomeMidnight(year: number, lang: Language): void {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const meta = getLanguageMeta(lang);
    const utter = new SpeechSynthesisUtterance(meta.welcomeMidnight(year));
    utter.lang = meta.locale;
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore
  }
}

export function cancelSpeech(): void {
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore
  }
}

/**
 * Generates a copyright-free procedural champagne/piano ambient soundtrack into a MediaStream
 * for "Gecenin Filmi" (Movie of the Night) rendering.
 */
export function startProceduralSoundtrack(
  style: 'midnight' | 'champagne',
  durationSec: number
): { stream: MediaStream; stop: () => void } {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  const dest = ctx.createMediaStreamDestination();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 1.5);
  master.gain.setValueAtTime(0.28, Math.max(ctx.currentTime + 1.6, ctx.currentTime + durationSec - 2));
  master.gain.linearRampToValueAtTime(0.001, ctx.currentTime + durationSec);
  master.connect(dest);
  master.connect(ctx.destination);

  // Warm lush major-7th / add9 chord progression (C Maj9 -> Am9 -> F Maj7 -> G6)
  const chords =
    style === 'midnight'
      ? [
          [261.63, 329.63, 392.0, 493.88, 587.33],
          [220.0, 261.63, 329.63, 392.0, 493.88],
          [174.61, 220.0, 261.63, 329.63, 392.0],
          [196.0, 246.94, 293.66, 329.63, 440.0],
        ]
      : [
          [293.66, 369.99, 440.0, 554.37, 659.25],
          [246.94, 293.66, 369.99, 440.0, 554.37],
          [196.0, 246.94, 293.66, 369.99, 440.0],
          [220.0, 277.18, 329.63, 392.0, 493.88],
        ];

  const barLen = 3.2;
  const bars = Math.ceil(durationSec / barLen) + 1;

  for (let b = 0; b < bars; b++) {
    const chord = chords[b % chords.length];
    const barStart = ctx.currentTime + b * barLen;
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = style === 'midnight' ? 'triangle' : 'sine';
      const noteStart = barStart + i * (style === 'midnight' ? 0.22 : 0.14);
      osc.frequency.setValueAtTime(freq, noteStart);
      noteGain.gain.setValueAtTime(0.0001, noteStart);
      noteGain.gain.linearRampToValueAtTime(0.11 / chord.length + 0.03, noteStart + 0.08);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + barLen * 0.95);
      osc.connect(noteGain);
      noteGain.connect(master);
      osc.start(noteStart);
      osc.stop(noteStart + barLen);
    });
  }

  return {
    stream: dest.stream,
    stop: () => {
      try {
        ctx.close();
      } catch {
        // Already closed
      }
    },
  };
}
