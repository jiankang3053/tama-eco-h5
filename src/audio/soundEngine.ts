// Procedural Web Audio API sound engine — zero external MP3 dependencies, instant mobile WeChat playback
// Creates cozy Nintendo / Animal Crossing-inspired pentatonic kalimba BGM + tactile candy Foley SFX

class TamaSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private stepIndex = 0;
  private muted = false;
  private bgmPlaying = false;
  private mode: 'cozy' | 'arcade' = 'cozy';

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.24;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlockAndStartBgm(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.bgmPlaying) {
      this.bgmPlaying = true;
      this.startLoop();
    }
  }

  public setMode(mode: 'cozy' | 'arcade'): void {
    if (this.mode === mode) return;
    this.mode = mode;
    this.stepIndex = 0;
    if (this.bgmPlaying) {
      this.stopLoop();
      this.startLoop();
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, ctx.currentTime, 0.03);
    }
    if (!this.muted && !this.bgmPlaying) {
      this.unlockAndStartBgm();
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private stopLoop(): void {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private startLoop(): void {
    this.stopLoop();
    const tempoMs = this.mode === 'arcade' ? 195 : 310;

    // Warm C-major / F-major pentatonic cozy melody (Animal Crossing / Nintendo Toy Box vibe)
    const cozyLead = [
      523.25, 659.25, 783.99, 0, 659.25, 783.99, 1046.5, 0,
      880.0, 783.99, 659.25, 587.33, 523.25, 0, 587.33, 659.25,
      698.46, 880.0, 1046.5, 0, 880.0, 783.99, 659.25, 0,
      587.33, 659.25, 783.99, 587.33, 523.25, 0, 0, 0
    ];
    const cozyBass = [
      261.63, 0, 0, 0, 261.63, 0, 0, 0,
      220.0, 0, 0, 0, 196.0, 0, 0, 0,
      174.61, 0, 0, 0, 196.0, 0, 0, 0,
      196.0, 0, 0, 0, 261.63, 0, 0, 0
    ];

    // Upbeat cute chiptune bounce for Arcade mode
    const arcadeLead = [
      523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 783.99, 0,
      587.33, 739.99, 880.0, 1174.66, 880.0, 783.99, 659.25, 0,
      698.46, 880.0, 1046.5, 1318.5, 1046.5, 880.0, 783.99, 659.25,
      587.33, 659.25, 783.99, 987.77, 1046.5, 0, 783.99, 0
    ];
    const arcadeBass = [
      261.63, 0, 196.0, 0, 261.63, 0, 196.0, 0,
      293.66, 0, 220.0, 0, 293.66, 0, 220.0, 0,
      174.61, 0, 220.0, 0, 261.63, 0, 196.0, 0,
      196.0, 0, 246.94, 0, 261.63, 0, 196.0, 0
    ];

    this.bgmTimer = window.setInterval(() => {
      if (this.muted || !this.ctx || !this.bgmGain || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const idx = this.stepIndex % 32;
      const lead = this.mode === 'arcade' ? arcadeLead[idx] : cozyLead[idx];
      const bass = this.mode === 'arcade' ? arcadeBass[idx] : cozyBass[idx];

      if (lead > 0) {
        this.playTone(
          lead,
          now,
          this.mode === 'arcade' ? 0.14 : 0.28,
          this.mode === 'arcade' ? 'triangle' : 'sine',
          this.mode === 'arcade' ? 0.24 : 0.28,
          this.bgmGain
        );
        // Subtle bell harmonic sparkle on cozy mode
        if (this.mode === 'cozy' && idx % 4 === 0) {
          this.playTone(lead * 2, now, 0.18, 'sine', 0.06, this.bgmGain);
        }
      }
      if (bass > 0) {
        this.playTone(
          bass,
          now,
          this.mode === 'arcade' ? 0.16 : 0.45,
          'triangle',
          this.mode === 'arcade' ? 0.18 : 0.16,
          this.bgmGain
        );
      }
      this.stepIndex++;
    }, tempoMs);
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    destination: AudioNode,
    endFreq?: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  // Tactile candy shell button click
  public playButtonClick(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    this.playTone(620, now, 0.055, 'triangle', 0.28, this.sfxGain, 920);
  }

  // Cute jelly "chu-mi" pet poke sound
  public playPetPoke(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    this.playTone(460, now, 0.09, 'sine', 0.34, this.sfxGain, 880);
    this.playTone(690, now + 0.075, 0.12, 'sine', 0.26, this.sfxGain, 1080);
  }

  // Egg tap crackle chime
  public playEggTap(step: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const base = 440 + step * 110;
    this.playTone(base, now, 0.1, 'triangle', 0.32, this.sfxGain, base * 1.35);
    this.playTone(base * 1.5, now + 0.06, 0.12, 'sine', 0.22, this.sfxGain);
  }

  // Hatch or Evolution celebration fanfare
  public playFanfare(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, now + i * 0.085, 0.28, 'triangle', 0.3, this.sfxGain!);
      this.playTone(n * 2, now + i * 0.085, 0.22, 'sine', 0.1, this.sfxGain!);
    });
  }

  // Arcade catch chime — pitch climbs with combo!
  public playCatch(combo: number, isSpecial = false): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
    const freq = scale[Math.min(combo, scale.length - 1)];
    this.playTone(freq, now, 0.11, 'sine', 0.32, this.sfxGain, freq * 1.12);
    if (isSpecial) {
      this.playTone(freq * 1.5, now + 0.05, 0.18, 'triangle', 0.25, this.sfxGain);
    }
  }

  // Arcade comical soft bonk when touching dark smog cloud
  public playBonk(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    this.playTone(260, now, 0.16, 'sawtooth', 0.2, this.sfxGain, 110);
  }

  // Water droplet bloop
  public playWater(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    this.playTone(380, now, 0.08, 'sine', 0.3, this.sfxGain, 760);
    this.playTone(540, now + 0.09, 0.1, 'sine', 0.26, this.sfxGain, 980);
  }

  // Sunbeam sparkle harp
  public playSparkle(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    [784, 988, 1175, 1568].forEach((f, i) => {
      this.playTone(f, now + i * 0.055, 0.2, 'sine', 0.2, this.sfxGain!);
    });
  }

  // Camera shutter snap for Blind-Box Poster
  public playShutter(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    this.playTone(1200, now, 0.04, 'square', 0.16, this.sfxGain, 420);
    this.playTone(880, now + 0.06, 0.14, 'triangle', 0.24, this.sfxGain, 1320);
  }
}

export const soundEngine = new TamaSoundEngine();
