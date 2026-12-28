import type { AudioPhase } from '../data/scenes';

/**
 * Procedural Web Audio synthesizer generating:
 * - Three-phase evolving cinematic ambient score (Mystery -> Discovery -> Hope)
 * - Subtle sound effects: heartbeat (Scene 01), soft blink, retinal scan sweep, transition chime
 * - Smooth ducking when voiceover narration is active
 */
class OptiSightSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private padFilter: BiquadFilterNode | null = null;
  private shimmerInterval: number | null = null;
  private heartbeatInterval: number | null = null;
  private enabled = false;
  private ducked = false;
  private currentPhase: AudioPhase = 1;
  private isPlaying = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.24;
      this.musicBus.connect(this.masterGain);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.35;
      this.sfxBus.connect(this.masterGain);

      this.padFilter = this.ctx.createBiquadFilter();
      this.padFilter.type = 'lowpass';
      this.padFilter.frequency.value = 420;
      this.padFilter.Q.value = 1.2;
      this.padFilter.connect(this.musicBus);
    }
    return this.ctx;
  }

  public unlockAndEnable(phase: AudioPhase, playing: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    this.enabled = true;
    this.isPlaying = playing;
    this.currentPhase = phase;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(playing ? 0.9 : 0.45, now, 0.35);

    this.rebuildPad(phase);
    this.startShimmerLoop();
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (!this.ctx || !this.masterGain) {
      if (next) this.unlockAndEnable(this.currentPhase, this.isPlaying);
      return;
    }
    if (next && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(next ? (this.isPlaying ? 0.9 : 0.3) : 0.0001, now, 0.25);

    if (next) {
      this.rebuildPad(this.currentPhase);
      this.startShimmerLoop();
    } else {
      this.stopHeartbeat();
      this.stopShimmerLoop();
    }
  }

  public setPlaying(playing: boolean): void {
    this.isPlaying = playing;
    if (!this.ctx || !this.masterGain || !this.enabled) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(playing ? 0.9 : 0.25, now, 0.4);
    if (!playing) {
      this.stopHeartbeat();
    }
  }

  public setDucked(ducked: boolean): void {
    this.ducked = ducked;
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;
    const target = ducked ? 0.13 : 0.28;
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(target, now, 0.35);
  }

  public setPhase(phase: AudioPhase): void {
    if (phase === this.currentPhase && this.padOscs.length > 0) return;
    this.currentPhase = phase;
    if (!this.enabled || !this.ctx) return;
    this.rebuildPad(phase);
  }

  private getChordForPhase(phase: AudioPhase): number[] {
    // Phase 1: D minor 9 low mystery & warmth (D2, A2, F3, E4)
    if (phase === 1) return [73.42, 110.0, 174.61, 220.0];
    // Phase 2: A minor / C major add9 discovery & precision (A2, E3, B3, G4)
    if (phase === 2) return [110.0, 164.81, 246.94, 329.63];
    // Phase 3: F major 9 luminous hope & finale (F2, C3, G3, A3, E4)
    return [87.31, 130.81, 196.0, 220.0, 329.63];
  }

  private rebuildPad(phase: AudioPhase): void {
    if (!this.ctx || !this.padFilter) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Fade out existing oscillators
    const oldOscs = this.padOscs;
    this.padOscs = [];
    oldOscs.forEach((osc) => {
      try {
        osc.stop(now + 1.8);
      } catch {
        // already stopped
      }
    });

    const freqs = this.getChordForPhase(phase);
    const filterTarget = phase === 1 ? 340 : phase === 2 ? 640 : 880;
    this.padFilter.frequency.cancelScheduledValues(now);
    this.padFilter.frequency.setTargetAtTime(filterTarget, now, 1.4);

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      // Slight organic detune for warmth
      osc.detune.setValueAtTime((idx - 1.5) * 4.5, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.1 / freqs.length + 0.04, now + 2.2);

      osc.connect(gain);
      gain.connect(this.padFilter!);
      osc.start(now);
      this.padOscs.push(osc);
    });
  }

  private startShimmerLoop(): void {
    if (this.shimmerInterval !== null) return;
    this.shimmerInterval = window.setInterval(() => {
      if (!this.enabled || !this.isPlaying || !this.ctx || !this.musicBus) return;
      if (this.currentPhase === 1) return; // Keep Phase 1 restrained & cinematic

      const notes =
        this.currentPhase === 2
          ? [329.63, 392.0, 493.88, 587.33, 659.25]
          : [349.23, 440.0, 523.25, 659.25, 783.99];
      const freq = notes[Math.floor(Math.random() * notes.length)];

      const ctx = this.ctx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const peak = this.ducked ? 0.025 : 0.05;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.15);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

      osc.connect(g);
      g.connect(this.musicBus);
      osc.start(now);
      osc.stop(now + 3.0);
    }, 2400);
  }

  private stopShimmerLoop(): void {
    if (this.shimmerInterval !== null) {
      window.clearInterval(this.shimmerInterval);
      this.shimmerInterval = null;
    }
  }

  public startHeartbeat(): void {
    this.stopHeartbeat();
    if (!this.enabled) return;
    this.playSingleHeartbeat();
    this.heartbeatInterval = window.setInterval(() => {
      if (!this.enabled || !this.isPlaying) return;
      this.playSingleHeartbeat();
    }, 1850);
  }

  public stopHeartbeat(): void {
    if (this.heartbeatInterval !== null) {
      window.clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  private playSingleHeartbeat(): void {
    if (!this.ctx || !this.sfxBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const thump = (offset: number, freq: number, vol: number) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(34, now + offset + 0.18);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(vol, now + offset + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.24);
      osc.connect(g);
      g.connect(this.sfxBus!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.28);
    };

    thump(0, 74, 0.35);
    thump(0.24, 62, 0.22);
  }

  public playTransitionSfx(sceneId: number): void {
    if (!this.enabled || !this.ctx || !this.sfxBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Gentle filtered breath/whoosh for scene transition
    const bufferSize = Math.floor(ctx.sampleRate * 0.5);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.35;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(sceneId >= 6 ? 780 : 380, now);
    filter.frequency.exponentialRampToValueAtTime(sceneId >= 6 ? 1900 : 180, now + 0.48);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    noise.start(now);

    // Subtle retinal scan chime for technical scenes (6, 8, 9, 10)
    if (sceneId === 6 || sceneId === 8 || sceneId === 9 || sceneId === 10) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(sceneId === 6 ? 523.25 : 659.25, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(sceneId === 6 ? 783.99 : 987.77, now + 0.55);
      g.gain.setValueAtTime(0.0001, now + 0.08);
      g.gain.linearRampToValueAtTime(0.06, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      osc.connect(g);
      g.connect(this.sfxBus);
      osc.start(now + 0.08);
      osc.stop(now + 0.95);
    }
  }

  public playBlinkSfx(): void {
    if (!this.enabled || !this.ctx || !this.sfxBus) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) ch[i] = (Math.random() * 2 - 1) * 0.2;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxBus);
    src.start(now);
  }
}

export const soundEngine = new OptiSightSoundEngine();
