import { DOCUMENT, Injectable, OnDestroy, computed, inject } from '@angular/core';
import { MIN_VOLUME } from './save-data';
import { StorageService } from './storage.service';

/** What a game can do with sound. */
export interface GameAudio {
  playNote(frequency: number, durationMs?: number): void;
  /** Sound that goes from one frequency to another, for funny effects. */
  playSlide(from: number, to: number, durationMs: number): void;
}

/** Sounds of one play. Releasing it stops them all, for good. */
export interface AudioSession {
  readonly audio: GameAudio;
  release(): void;
}

interface Voice {
  readonly owner: GameAudio;
  readonly oscillator: OscillatorNode;
  /** Separate from the envelope, so that a note can be faded out at any point of it. */
  readonly fade: GainNode;
}

export const MAX_VOICES = 6;
/** MAX_VOICES notes at this volume stay below 1, the level at which sound saturates. */
const NOTE_VOLUME = 0.14;
/** Volume just before the release, compared with the start: the note fades like a chime. */
const DECAY_RATIO = 0.25;
/** Strength of each harmonic, from the fundamental. The weak ones make the sound warmer. */
const HARMONICS = [1, 0.25, 0.1];
const ATTACK_S = 0.02;
const RELEASE_S = 0.12;
const FADE_OUT_S = 0.03;
/** Fast enough to feel immediate, slow enough to avoid a click. */
const MUTE_TIME_CONSTANT_S = 0.005;

// Safari on iPad only accepts the end of a touch as a gesture, other browsers accept its start.
const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const;

@Injectable({ providedIn: 'root' })
export class AudioService implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(StorageService);
  private context?: AudioContext;
  private master?: GainNode;
  private timbre?: PeriodicWave;
  /** Oldest first. */
  private voices: Voice[] = [];

  readonly muted = computed(() => this.storage.data().muted);
  /** Chosen by the parents, even while the sound is off. */
  readonly volume = computed(() => this.storage.data().volume);

  constructor() {
    // These listeners stay: Safari can interrupt the sound again each time the iPad sleeps.
    for (const gesture of GESTURES) {
      this.document.addEventListener(gesture, this.unlock, { capture: true, passive: true });
    }
  }

  ngOnDestroy(): void {
    for (const gesture of GESTURES) {
      this.document.removeEventListener(gesture, this.unlock, { capture: true });
    }
    void this.context?.close();
  }

  toggleMuted(): void {
    this.storage.update((data) => ({ ...data, muted: !data.muted }));
    this.applyVolume();
  }

  setVolume(volume: number): void {
    const allowed = Math.min(Math.max(volume, MIN_VOLUME), 1);
    this.storage.update((data) => ({ ...data, volume: allowed }));
    this.applyVolume();
  }

  openSession(): AudioSession {
    let released = false;
    const audio: GameAudio = {
      playNote: (frequency, durationMs = 600) => {
        if (!released) {
          this.play(audio, frequency, frequency, durationMs / 1000);
        }
      },
      playSlide: (from, to, durationMs) => {
        if (!released) {
          this.play(audio, from, to, durationMs / 1000);
        }
      },
    };
    return {
      audio,
      release: () => {
        released = true;
        this.voices.filter(({ owner }) => owner === audio).forEach((voice) => this.stop(voice));
      },
    };
  }

  private applyVolume(): void {
    if (this.context && this.master) {
      const { currentTime } = this.context;
      this.master.gain.setTargetAtTime(this.mainVolume(), currentTime, MUTE_TIME_CONSTANT_S);
    }
  }

  private mainVolume(): number {
    return this.muted() ? 0 : this.volume();
  }

  private readonly unlock = (): void => {
    this.context ??= this.createContext();
    // "suspended" before the first gesture, "interrupted" in Safari after sleep.
    if (this.context && this.context.state !== 'running') {
      // A refusal is harmless: the next gesture tries again.
      this.context.resume().catch(() => undefined);
    }
  };

  private createContext(): AudioContext | undefined {
    const view = this.document.defaultView;
    if (!view || !('AudioContext' in view)) {
      return undefined;
    }
    // Asks the iPad to play even in silent mode. Only Safari has this API.
    const { audioSession } = view.navigator as Navigator & { audioSession?: { type: string } };
    if (audioSession) {
      audioSession.type = 'playback';
    }

    const context = new AudioContext();
    this.master = context.createGain();
    this.master.gain.value = this.mainVolume();
    this.master.connect(context.destination);
    // The browser scales the wave so that it never exceeds 1. The first value is not used.
    this.timbre = context.createPeriodicWave(
      new Float32Array(HARMONICS.length + 1),
      new Float32Array([0, ...HARMONICS]),
    );
    return context;
  }

  private play(owner: GameAudio, from: number, to: number, duration: number): void {
    // No context means no gesture yet: the browser would refuse the sound.
    if (!this.context || !this.master || !this.timbre) {
      return;
    }
    if (this.voices.length >= MAX_VOICES) {
      this.stop(this.voices[0]);
    }

    const start = this.context.currentTime;
    const end = start + Math.max(duration, ATTACK_S + RELEASE_S);

    const oscillator = this.context.createOscillator();
    oscillator.setPeriodicWave(this.timbre);
    oscillator.frequency.setValueAtTime(from, start);
    if (to !== from) {
      oscillator.frequency.exponentialRampToValueAtTime(to, end);
    }

    const envelope = this.context.createGain();
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(NOTE_VOLUME, start + ATTACK_S);
    envelope.gain.exponentialRampToValueAtTime(NOTE_VOLUME * DECAY_RATIO, end - RELEASE_S);
    envelope.gain.linearRampToValueAtTime(0, end);

    const fade = this.context.createGain();
    oscillator.connect(envelope).connect(fade).connect(this.master);

    const voice: Voice = { owner, oscillator, fade };
    this.voices.push(voice);
    oscillator.onended = () => {
      this.forget(voice);
      fade.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(end);
  }

  private stop(voice: Voice): void {
    this.forget(voice);
    const context = this.context!;
    if (context.state !== 'running') {
      // Time is frozen: a fade would be heard later, when the sound comes back.
      voice.fade.disconnect();
      voice.oscillator.stop();
      return;
    }
    const now = context.currentTime;
    voice.fade.gain.setValueAtTime(1, now);
    voice.fade.gain.linearRampToValueAtTime(0, now + FADE_OUT_S);
    voice.oscillator.stop(now + FADE_OUT_S);
  }

  private forget(voice: Voice): void {
    this.voices = this.voices.filter((other) => other !== voice);
  }
}
