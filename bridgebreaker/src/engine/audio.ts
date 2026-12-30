import type { SoundEvent } from './types';

export class SoundSynth {
  private ctx: AudioContext | null = null;
  private muted: boolean;
  private lastShootAt = 0;

  constructor(muted: boolean) {
    this.muted = muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (this.muted || typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const AudioCtor =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtor) return;
        this.ctx = new AudioCtor();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      this.ctx = null;
    }
  }

  public playEvents(events: readonly SoundEvent[]): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    for (const ev of events) {
      this.playOne(ev);
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    gainPeak: number,
    type: OscillatorType,
  ): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);

    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  }

  private playOne(ev: SoundEvent): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    switch (ev) {
      case 'shoot':
        if (now - this.lastShootAt < 0.055) return;
        this.lastShootAt = now;
        this.playTone(460, 170, 0.045, 0.035, 'square');
        break;
      case 'gatePositive':
        this.playTone(440, 880, 0.14, 0.09, 'triangle');
        break;
      case 'gateNegative':
        this.playTone(220, 95, 0.16, 0.09, 'sawtooth');
        break;
      case 'gateFlip':
        this.playTone(520, 1040, 0.12, 0.08, 'sine');
        break;
      case 'crateBreak':
        this.playTone(300, 760, 0.18, 0.1, 'triangle');
        break;
      case 'enemyKill':
        this.playTone(240, 110, 0.05, 0.03, 'triangle');
        break;
      case 'bossKill':
        this.playTone(180, 48, 0.4, 0.15, 'sawtooth');
        break;
      case 'playerHit':
        this.playTone(150, 70, 0.09, 0.07, 'sawtooth');
        break;
      case 'victory':
        this.playTone(523, 1046, 0.28, 0.1, 'triangle');
        break;
      case 'defeat':
        this.playTone(260, 80, 0.35, 0.11, 'sawtooth');
        break;
    }
  }
}
