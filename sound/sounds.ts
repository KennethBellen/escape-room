import { useSoundStore } from './soundStore';

let context: AudioContext | null = null;
let master: GainNode | null = null;
let hum: { oscillator: OscillatorNode; gain: GainNode } | null = null;

function getAudio() {
  if (typeof window === 'undefined') return null;
  if (!context) {
    const AudioCtor = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
    master = context.createGain();
    master.gain.value = 0.6;
    master.connect(context.destination);
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function isMuted() {
  return useSoundStore.getState().muted;
}

interface ToneOptions {
  frequency: number;
  endFrequency?: number;
  type?: OscillatorType;
  duration?: number;
  volume?: number;
  delay?: number;
}

function tone({ frequency, endFrequency, type = 'sine', duration = 0.15, volume = 0.2, delay = 0 }: ToneOptions) {
  const audio = getAudio();
  if (!audio || !master || isMuted()) return;

  const start = audio.currentTime + delay;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gain).connect(master);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

function thud(delay = 0, volume = 0.35) {
  const audio = getAudio();
  if (!audio || !master || isMuted()) return;

  const start = audio.currentTime + delay;
  const length = Math.floor(audio.sampleRate * 0.12);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length);

  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.value = 500;
  gain.gain.value = volume;

  source.connect(filter).connect(gain).connect(master);
  source.start(start);
}

export const sounds = {
  click: () => tone({ frequency: 900, endFrequency: 600, type: 'triangle', duration: 0.05, volume: 0.12 }),
  dial: () => tone({ frequency: 1800, type: 'square', duration: 0.02, volume: 0.04 }),
  wrong: () => {
    tone({ frequency: 180, endFrequency: 110, type: 'sawtooth', duration: 0.3, volume: 0.12 });
    tone({ frequency: 186, endFrequency: 114, type: 'sawtooth', duration: 0.3, volume: 0.08 });
  },
  success: () => {
    [523, 659, 784].forEach((frequency, i) =>
      tone({ frequency, type: 'triangle', duration: 0.2, volume: 0.14, delay: i * 0.07 }),
    );
  },
  hint: () => tone({ frequency: 880, endFrequency: 1320, duration: 0.3, volume: 0.12 }),
  unlock: () => {
    thud(0);
    tone({ frequency: 200, endFrequency: 90, type: 'square', duration: 0.12, volume: 0.12 });
    thud(0.18, 0.25);
    tone({ frequency: 660, type: 'triangle', duration: 0.35, volume: 0.12, delay: 0.3 });
  },
  powerUp: () => {
    tone({ frequency: 60, endFrequency: 240, type: 'sawtooth', duration: 1.2, volume: 0.12 });
    tone({ frequency: 120, endFrequency: 480, duration: 1.2, volume: 0.1 });
  },
  tick: () => tone({ frequency: 1200, type: 'square', duration: 0.03, volume: 0.05 }),
  victory: () => {
    [523, 659, 784, 1047].forEach((frequency, i) =>
      tone({ frequency, type: 'triangle', duration: 0.6, volume: 0.13, delay: i * 0.12 }),
    );
  },
  lose: () => {
    [392, 330, 262, 196].forEach((frequency, i) =>
      tone({ frequency, type: 'sawtooth', duration: 0.4, volume: 0.1, delay: i * 0.18 }),
    );
  },
};

export function startHum() {
  const audio = getAudio();
  if (!audio || !master || hum || isMuted()) return;

  const oscillator = audio.createOscillator();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  oscillator.type = 'sawtooth';
  oscillator.frequency.value = 55;
  filter.type = 'lowpass';
  filter.frequency.value = 180;
  gain.gain.setValueAtTime(0.0001, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.05, audio.currentTime + 1);

  oscillator.connect(filter).connect(gain).connect(master);
  oscillator.start();
  hum = { oscillator, gain };
}

export function stopHum() {
  if (!hum || !context) return;
  const { oscillator, gain } = hum;
  hum = null;
  gain.gain.cancelScheduledValues(context.currentTime);
  gain.gain.setValueAtTime(gain.gain.value, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.5);
  oscillator.stop(context.currentTime + 0.6);
}

export function unlockAudio() {
  getAudio();
}
