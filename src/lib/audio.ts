// Web Audio API Holiday Music Box & Festive Chimes

interface MelodyNote {
  midi: number | null; // null = rest
  beats: number;
  harmony?: number; // optional bass/chord midi note
}

export interface HolidayTrack {
  id: string;
  title: string;
  bpm: number;
  notes: MelodyNote[];
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Four classic public-domain Christmas music box arrangements
export const HOLIDAY_TRACKS: HolidayTrack[] = [
  {
    id: 'we-wish-you',
    title: 'We Wish You a Merry Christmas',
    bpm: 132,
    notes: [
      { midi: 62, beats: 1, harmony: 50 },
      { midi: 67, beats: 1, harmony: 55 },
      { midi: 67, beats: 0.5 },
      { midi: 69, beats: 0.5 },
      { midi: 67, beats: 0.5 },
      { midi: 66, beats: 0.5 },
      { midi: 64, beats: 1, harmony: 52 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 69, beats: 1, harmony: 57 },
      { midi: 69, beats: 0.5 },
      { midi: 71, beats: 0.5 },
      { midi: 69, beats: 0.5 },
      { midi: 67, beats: 0.5 },
      { midi: 66, beats: 1, harmony: 50 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 71, beats: 1, harmony: 59 },
      { midi: 71, beats: 0.5 },
      { midi: 72, beats: 0.5 },
      { midi: 71, beats: 0.5 },
      { midi: 69, beats: 0.5 },
      { midi: 67, beats: 1, harmony: 55 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 0.5 },
      { midi: 62, beats: 0.5 },
      { midi: 64, beats: 1, harmony: 52 },
      { midi: 69, beats: 1, harmony: 57 },
      { midi: 66, beats: 1, harmony: 50 },
      { midi: 67, beats: 2, harmony: 55 },
      { midi: null, beats: 1 },
    ],
  },
  {
    id: 'silent-night',
    title: 'Silent Night',
    bpm: 92,
    notes: [
      { midi: 67, beats: 1.5, harmony: 55 },
      { midi: 69, beats: 0.5 },
      { midi: 67, beats: 1 },
      { midi: 64, beats: 3, harmony: 48 },
      { midi: 67, beats: 1.5, harmony: 55 },
      { midi: 69, beats: 0.5 },
      { midi: 67, beats: 1 },
      { midi: 64, beats: 3, harmony: 48 },
      { midi: 74, beats: 2, harmony: 50 },
      { midi: 74, beats: 1 },
      { midi: 71, beats: 3, harmony: 55 },
      { midi: 72, beats: 2, harmony: 48 },
      { midi: 72, beats: 1 },
      { midi: 67, beats: 3, harmony: 55 },
      { midi: 69, beats: 2, harmony: 53 },
      { midi: 69, beats: 1 },
      { midi: 72, beats: 1.5, harmony: 48 },
      { midi: 71, beats: 0.5 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 1.5, harmony: 55 },
      { midi: 69, beats: 0.5 },
      { midi: 67, beats: 1 },
      { midi: 64, beats: 3, harmony: 48 },
      { midi: 74, beats: 2, harmony: 50 },
      { midi: 74, beats: 1 },
      { midi: 77, beats: 1.5, harmony: 53 },
      { midi: 74, beats: 0.5 },
      { midi: 71, beats: 1 },
      { midi: 72, beats: 3, harmony: 48 },
      { midi: 76, beats: 3, harmony: 52 },
      { midi: 72, beats: 1.5, harmony: 48 },
      { midi: 67, beats: 0.5 },
      { midi: 64, beats: 1 },
      { midi: 67, beats: 1.5, harmony: 55 },
      { midi: 65, beats: 0.5 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 3, harmony: 48 },
      { midi: null, beats: 1.5 },
    ],
  },
  {
    id: 'jingle-bells',
    title: 'Jingle Bells',
    bpm: 138,
    notes: [
      { midi: 64, beats: 1, harmony: 48 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 2, harmony: 55 },
      { midi: 64, beats: 1, harmony: 48 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 2, harmony: 55 },
      { midi: 64, beats: 1, harmony: 48 },
      { midi: 67, beats: 1 },
      { midi: 60, beats: 1.5, harmony: 52 },
      { midi: 62, beats: 0.5 },
      { midi: 64, beats: 3, harmony: 48 },
      { midi: null, beats: 1 },
      { midi: 65, beats: 1, harmony: 53 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1.5 },
      { midi: 65, beats: 0.5 },
      { midi: 65, beats: 1, harmony: 48 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 0.5 },
      { midi: 64, beats: 0.5 },
      { midi: 64, beats: 1, harmony: 50 },
      { midi: 62, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 62, beats: 2, harmony: 55 },
      { midi: 67, beats: 2, harmony: 55 },
      { midi: 64, beats: 1, harmony: 48 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 2, harmony: 55 },
      { midi: 64, beats: 1, harmony: 48 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 2, harmony: 55 },
      { midi: 64, beats: 1, harmony: 48 },
      { midi: 67, beats: 1 },
      { midi: 60, beats: 1.5, harmony: 52 },
      { midi: 62, beats: 0.5 },
      { midi: 64, beats: 3, harmony: 48 },
      { midi: null, beats: 1 },
      { midi: 65, beats: 1, harmony: 53 },
      { midi: 65, beats: 1 },
      { midi: 65, beats: 1.5 },
      { midi: 65, beats: 0.5 },
      { midi: 65, beats: 1, harmony: 48 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 1 },
      { midi: 64, beats: 0.5 },
      { midi: 64, beats: 0.5 },
      { midi: 67, beats: 1, harmony: 55 },
      { midi: 67, beats: 1 },
      { midi: 65, beats: 1 },
      { midi: 62, beats: 1 },
      { midi: 60, beats: 3, harmony: 48 },
      { midi: null, beats: 1 },
    ],
  },
  {
    id: 'deck-the-halls',
    title: 'Deck the Halls',
    bpm: 132,
    notes: [
      { midi: 72, beats: 1.5, harmony: 48 },
      { midi: 71, beats: 0.5 },
      { midi: 69, beats: 1, harmony: 53 },
      { midi: 67, beats: 1, harmony: 48 },
      { midi: 65, beats: 1, harmony: 53 },
      { midi: 67, beats: 1, harmony: 55 },
      { midi: 69, beats: 1, harmony: 53 },
      { midi: 65, beats: 1, harmony: 48 },
      { midi: 67, beats: 0.5, harmony: 55 },
      { midi: 69, beats: 0.5 },
      { midi: 71, beats: 0.5 },
      { midi: 67, beats: 0.5 },
      { midi: 69, beats: 1.5, harmony: 53 },
      { midi: 67, beats: 0.5 },
      { midi: 65, beats: 1, harmony: 50 },
      { midi: 64, beats: 1, harmony: 48 },
      { midi: 65, beats: 2, harmony: 53 },
      { midi: null, beats: 1 },
    ],
  },
];

class HolidayAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private feedbackGain: GainNode | null = null;
  private timer: number | null = null;
  private isPlaying = false;
  private trackIndex = 0;
  private noteIndex = 0;
  private volume = 0.42;
  private sfxEnabled = true;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      // Soft music box echo
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.28;
      this.feedbackGain = this.ctx.createGain();
      this.feedbackGain.gain.value = 0.24;

      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2600;

      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.feedbackGain);
      this.feedbackGain.connect(this.delayNode);
      delayFilter.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Autoplay restriction before gesture
      });
    }
    return this.ctx;
  }

  private playChimeTone(freq: number, duration: number, gainLevel = 0.24, soft = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // Primary celesta sine + delicate harmonic overtone
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * (soft ? 2 : 3), now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainLevel, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const overtoneEnv = ctx.createGain();
    overtoneEnv.gain.setValueAtTime(0.0001, now);
    overtoneEnv.gain.linearRampToValueAtTime(gainLevel * 0.14, now + 0.01);
    overtoneEnv.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.5);

    osc.connect(env);
    overtone.connect(overtoneEnv);
    overtoneEnv.connect(env);
    env.connect(this.masterGain);
    if (this.delayNode && !soft) {
      env.connect(this.delayNode);
    }

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.04);
    }
  }

  getVolume() {
    return this.volume;
  }

  setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  startMusic(trackIdx?: number) {
    if (typeof trackIdx === 'number') {
      this.trackIndex = ((trackIdx % HOLIDAY_TRACKS.length) + HOLIDAY_TRACKS.length) % HOLIDAY_TRACKS.length;
      this.noteIndex = 0;
    }
    this.ensureContext();
    this.stopTimer();
    this.isPlaying = true;
    this.scheduleNextNote();
  }

  stopMusic() {
    this.isPlaying = false;
    this.stopTimer();
  }

  private stopTimer() {
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private scheduleNextNote() {
    if (!this.isPlaying) return;
    const track = HOLIDAY_TRACKS[this.trackIndex];
    const note = track.notes[this.noteIndex];
    const beatMs = (60 / track.bpm) * 1000;
    const durSec = Math.max(0.4, (note.beats * beatMs) / 1000 * 1.45);

    if (note.midi !== null) {
      this.playChimeTone(midiToFreq(note.midi), durSec, 0.22, false);
    }
    if (note.harmony) {
      this.playChimeTone(midiToFreq(note.harmony), durSec * 1.35, 0.1, true);
    }

    this.noteIndex += 1;
    if (this.noteIndex >= track.notes.length) {
      this.noteIndex = 0;
    }

    this.timer = window.setTimeout(() => {
      this.scheduleNextNote();
    }, Math.max(120, note.beats * beatMs));
  }

  getTrackIndex() {
    return this.trackIndex;
  }

  getIsPlaying() {
    return this.isPlaying;
  }

  // Tactile festive sound effects
  playOrnamentChime() {
    if (!this.sfxEnabled) return;
    const notes = [76, 79, 84, 88];
    const pick = notes[Math.floor(Math.random() * notes.length)];
    this.playChimeTone(midiToFreq(pick), 0.75, 0.18, false);
  }

  playLightSwitch() {
    if (!this.sfxEnabled) return;
    this.playChimeTone(midiToFreq(81), 0.35, 0.12, true);
    window.setTimeout(() => {
      this.playChimeTone(midiToFreq(88), 0.45, 0.12, false);
    }, 65);
  }

  playGiftShake() {
    if (!this.sfxEnabled) return;
    const notes = [79, 84, 79, 86];
    notes.forEach((m, i) => {
      window.setTimeout(() => {
        this.playChimeTone(midiToFreq(m), 0.28, 0.1, true);
      }, i * 55);
    });
  }

  playGiftDrop() {
    if (!this.sfxEnabled) return;
    const chord = [60, 64, 67, 72];
    chord.forEach((m, i) => {
      window.setTimeout(() => {
        this.playChimeTone(midiToFreq(m), 0.9, 0.15, false);
      }, i * 70);
    });
  }

  playGiftUnwrap() {
    if (!this.sfxEnabled) return;
    const arpeggio = [60, 64, 67, 71, 72, 76, 79, 84];
    arpeggio.forEach((m, i) => {
      window.setTimeout(() => {
        this.playChimeTone(midiToFreq(m), 1.25, 0.17, false);
      }, i * 75);
    });
  }
}

export const holidayAudio = new HolidayAudioEngine();
