/**
 * Web Audio API Sound Synthesizer & Procedural Anime Duel BGM Engine
 * Includes 2-stage Dynamic Battle Music (Normal Duel & Climax 1-Heart Theme)
 * plus distinct elemental & tactical Skill Sound Effects!
 */
class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;     // SFX mute
    this.bgmMuted = false;  // BGM mute
    this.bgmPlaying = false;
    this.bgmClimax = false;
    this.bgmStep = 0;
    this.bgmTimer = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  toggleBGM() {
    this.bgmMuted = !this.bgmMuted;
    if (this.bgmMuted) {
      this.stopBGM();
    } else {
      this.startBGM(this.bgmClimax);
    }
    return this.bgmMuted;
  }

  setClimaxMode(isClimax) {
    if (this.bgmClimax === isClimax) return;
    this.bgmClimax = isClimax;
    if (this.bgmPlaying && !this.bgmMuted) {
      this.stopBGM();
      this.startBGM(isClimax);
    }
  }

  /**
   * Procedural Egyptian-Anime Tactical Duel BGM (Phrygian Dominant / D Minor)
   * Sounds energetic & dramatic like GBA/PS1 Yu-Gi-Oh! & Shinobi battle themes!
   */
  startBGM(climax = false) {
    this.bgmClimax = climax;
    if (this.bgmMuted) return;
    this.init();
    if (!this.ctx) return;

    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }

    this.bgmPlaying = true;
    const bpm = climax ? 148 : 126;
    const sixteenthMs = (60 / bpm / 4) * 1000;

    // Frequencies (D Phrygian Dominant: D, Eb, F#, G, A, Bb, C)
    // Bassline pattern (32 steps = 2 bars of 16th notes)
    const bassLine = [
      73.42, 0, 73.42, 73.42,   77.78, 0, 73.42, 0,
      73.42, 0, 92.50, 0,       98.00, 0, 87.31, 77.78,
      73.42, 0, 73.42, 73.42,   110.00, 0, 98.00, 0,
      116.54, 0, 110.00, 0,     92.50, 0, 77.78, 87.31
    ];

    // Lead melody (32 steps, 0 = sustain/rest)
    const leadNormal = [
      293.66, 0, 0, 311.13,     369.99, 0, 392.00, 0,
      440.00, 0, 466.16, 440.00, 392.00, 0, 369.99, 0,
      293.66, 0, 392.00, 0,     440.00, 0, 523.25, 0,
      466.16, 0, 440.00, 392.00, 369.99, 0, 311.13, 0
    ];

    const leadClimax = [
      587.33, 0, 440.00, 587.33, 622.25, 0, 587.33, 440.00,
      739.99, 0, 783.99, 0,      880.00, 0, 783.99, 739.99,
      587.33, 0, 698.46, 0,      880.00, 0, 932.33, 880.00,
      783.99, 0, 739.99, 622.25, 587.33, 0, 440.00, 0
    ];

    this.bgmTimer = setInterval(() => {
      if (this.bgmMuted || !this.ctx || this.ctx.state !== 'running') return;
      const step = this.bgmStep % 32;
      const stepDur = sixteenthMs / 1000;

      // 1. Driving Bass
      const bFreq = bassLine[step];
      if (bFreq > 0) {
        this.playBGMNote(bFreq, 'sawtooth', stepDur * 1.35, 0.042, 700);
      }

      // 2. Dramatic Lead Synth
      const melody = this.bgmClimax ? leadClimax : leadNormal;
      const lFreq = melody[step];
      if (lFreq > 0) {
        this.playBGMNote(lFreq, 'triangle', stepDur * 1.9, 0.046, 2200);
        // Subtle octave shimmer on climax
        if (this.bgmClimax && step % 4 === 0) {
          this.playBGMNote(lFreq * 0.5, 'square', stepDur * 1.6, 0.02, 1200);
        }
      }

      // 3. Harmonic Pad Chord on bar start
      if (step === 0 || step === 16) {
        const root = step === 0 ? 146.83 : 155.56; // D3 -> Eb3
        this.playBGMNote(root, 'sine', stepDur * 14, 0.032, 900);
        this.playBGMNote(root * 1.5, 'sine', stepDur * 14, 0.025, 900);
      }

      // 4. Percussion (Kick on 0, 8, 16, 24; Snare on 4, 12, 20, 28; Hi-hat on offbeats)
      if (step % 8 === 0 || (this.bgmClimax && step % 8 === 6)) {
        this.playBGMKick();
      }
      if (step % 8 === 4) {
        this.playBGMSnare(0.032);
      } else if (step % 2 === 1) {
        this.playBGMSnare(0.011, 5200);
      }

      this.bgmStep++;
    }, sixteenthMs);
  }

  stopBGM() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playBGMNote(freq, type, duration, vol, filterCutoff = 1600) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterCutoff, now);

    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playBGMKick() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.11);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playBGMSnare(vol = 0.03, freq = 2200) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.07);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.setValueAtTime(freq, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.07);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }

  // ======================== CORE SFX PRIMITIVES ========================
  playTone(freq, type = 'sine', duration = 0.15, vol = 0.18, slideTo = null, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration = 0.12, vol = 0.15, filterFreq = 1200, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
  }

  click() {
    this.playTone(620, 'triangle', 0.06, 0.1, 880);
  }

  wheelTick(pitchOffset = 0) {
    this.playTone(820 + pitchOffset, 'triangle', 0.038, 0.11, 520);
  }

  wheelJackpot() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.playTone(f, 'triangle', 0.28, 0.2, f * 1.02, idx * 0.075);
    });
  }

  turnStart(isMyTurn = true) {
    if (isMyTurn) {
      this.playTone(587.33, 'triangle', 0.14, 0.16, 783.99, 0);
      this.playTone(880.00, 'sine', 0.24, 0.18, 1046.5, 0.09);
    } else {
      this.playTone(440.00, 'triangle', 0.14, 0.11, 349.23, 0);
    }
  }

  aiHint() {
    this.playTone(659.25, 'sine', 0.11, 0.14, 880, 0);
    this.playTone(987.77, 'triangle', 0.18, 0.15, 1174.66, 0.07);
  }

  diceRoll() {
    for (let i = 0; i < 7; i++) {
      const d = i * 0.085;
      this.playNoise(0.045, 0.14, 1800 + (i % 3) * 500, d);
      this.playTone(260 + i * 45, 'triangle', 0.05, 0.08, 180, d);
    }
  }

  diceLock(isSummon = false) {
    if (isSummon) {
      this.playTone(523.25, 'sine', 0.22, 0.2, 783.99, 0);
      this.playTone(783.99, 'triangle', 0.35, 0.22, 1046.5, 0.12);
    } else {
      this.playTone(380, 'triangle', 0.12, 0.14, 480, 0);
    }
  }

  dimensionUnfold() {
    const notes = [392, 493.88, 587.33, 783.99, 987.77, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', 0.22, 0.16, n * 1.02, idx * 0.055);
    });
  }

  step() {
    this.playTone(210, 'sine', 0.08, 0.12, 140);
  }

  swordSlash() {
    this.playNoise(0.18, 0.26, 2400, 0);
    this.playTone(760, 'sawtooth', 0.16, 0.18, 120, 0.02);
  }

  shieldBlock() {
    this.playTone(880, 'square', 0.08, 0.15, 620, 0);
    this.playTone(1320, 'triangle', 0.25, 0.19, 880, 0.04);
  }

  trapTrigger() {
    this.playNoise(0.16, 0.2, 1500, 0);
    this.playTone(680, 'sawtooth', 0.12, 0.18, 220, 0.02);
    this.playTone(520, 'sawtooth', 0.18, 0.18, 140, 0.12);
  }

  explosion() {
    this.playNoise(0.42, 0.3, 420, 0);
    this.playTone(150, 'sawtooth', 0.38, 0.24, 38, 0);
  }

  heartDamage() {
    this.playNoise(0.35, 0.3, 600, 0);
    this.playTone(320, 'sawtooth', 0.32, 0.25, 80, 0);
    this.playTone(240, 'square', 0.36, 0.2, 60, 0.12);
  }

  /**
   * Dedicated Elemental & Tactical Skill Sound Effects!
   */
  playSkillSFX(fxStyle = 'DARK_MAGIC') {
    switch (fxStyle) {
      case 'LIGHTNING': // Chidori / Raikiri / Summoned Skull / Indra Arrow
        for (let i = 0; i < 6; i++) {
          this.playTone(1400 + (i % 2) * 700, 'sawtooth', 0.065, 0.16, 520, i * 0.055);
          this.playNoise(0.06, 0.18, 3600, i * 0.055);
        }
        this.playTone(280, 'square', 0.28, 0.2, 70, 0.32);
        break;

      case 'FIRE': // Red-Eyes / Gamabunta / Baby Dragon / Amaterasu
        this.playTone(280, 'sawtooth', 0.35, 0.18, 95, 0);
        this.playNoise(0.45, 0.26, 750, 0.04);
        this.playNoise(0.32, 0.2, 1600, 0.15);
        break;

      case 'WIND_SPIRAL': // Rasengan / Rasenshuriken
        this.playTone(320, 'sine', 0.28, 0.18, 1280, 0);
        this.playTone(480, 'triangle', 0.3, 0.16, 1760, 0.08);
        this.playNoise(0.35, 0.22, 2800, 0.12);
        this.playTone(210, 'sawtooth', 0.28, 0.24, 65, 0.34);
        break;

      case 'LIGHT_BEAM': // Blue-Eyes Burst Stream / Kurama Bijuu Bomb
        this.playTone(440, 'sine', 0.25, 0.18, 1760, 0);
        this.playTone(880, 'triangle', 0.48, 0.24, 220, 0.22);
        this.playNoise(0.45, 0.28, 1200, 0.22);
        break;

      case 'TELEPORT': // Warp Vortex / Flying Raijin / Strike Ninja / Rinnegan Swap
        this.playTone(980, 'sine', 0.14, 0.18, 280, 0);
        this.playTone(320, 'triangle', 0.22, 0.2, 1480, 0.13);
        this.playNoise(0.12, 0.14, 3400, 0.08);
        break;

      case 'BUFF': // Orgoth / Celtic Guardian / Twin Swords
        [440, 554.37, 659.25, 880].forEach((f, idx) => {
          this.playTone(f, 'triangle', 0.18, 0.17, f * 1.04, idx * 0.065);
        });
        break;

      case 'WATER': // Gamakichi Water Gun
        this.playNoise(0.24, 0.22, 1900, 0);
        this.playTone(620, 'sine', 0.22, 0.16, 260, 0.04);
        break;

      case 'DARK_MAGIC': // Dark Magician / DMG / Genjutsu
      default:
        this.playTone(220, 'sawtooth', 0.25, 0.16, 660, 0);
        this.playTone(554.37, 'triangle', 0.38, 0.2, 180, 0.16);
        this.playNoise(0.32, 0.2, 1800, 0.16);
        break;
    }
  }

  magicCast() {
    this.playSkillSFX('DARK_MAGIC');
  }

  victory() {
    this.stopBGM();
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, i) => {
      this.playTone(f, 'triangle', 0.45, 0.22, null, i * 0.11);
    });
    this.playTone(1318.5, 'sine', 0.75, 0.24, null, 0.48);
  }

  defeat() {
    this.stopBGM();
    const notes = [392, 369.99, 349.23, 293.66];
    notes.forEach((f, i) => {
      this.playTone(f, 'sawtooth', 0.38, 0.16, f * 0.96, i * 0.18);
    });
  }
}

window.SFX = new SoundManager();
