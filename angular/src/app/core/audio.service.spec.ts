import { TestBed } from '@angular/core/testing';
import { AudioService, MAX_VOICES } from './audio.service';

/** Records the automation of a volume. */
class FakeParam {
  value = 1;
  readonly events: [name: string, value: number, time: number][] = [];
  setValueAtTime = (value: number, time: number) => this.events.push(['set', value, time]);
  linearRampToValueAtTime = (value: number, time: number) =>
    this.events.push(['ramp', value, time]);
  exponentialRampToValueAtTime = (value: number, time: number) =>
    this.events.push(['decay', value, time]);
  setTargetAtTime = (value: number, time: number) => this.events.push(['target', value, time]);
}

class FakeNode {
  target?: FakeNode;
  readonly gain = new FakeParam();
  readonly frequency = new FakeParam();
  setPeriodicWave = vi.fn();
  onended?: () => void;
  start = vi.fn();
  stop = vi.fn();
  disconnect = vi.fn(() => (this.target = undefined));
  connect = (target: FakeNode) => (this.target = target);
}

class FakeAudioContext {
  static instances: FakeAudioContext[] = [];
  static initialState = 'suspended';
  state = FakeAudioContext.initialState;
  currentTime = 10;
  readonly destination = new FakeNode();
  readonly oscillators: FakeNode[] = [];
  readonly gains: FakeNode[] = [];
  resume = vi.fn(async () => {
    this.state = 'running';
  });
  close = vi.fn(async () => undefined);

  constructor() {
    FakeAudioContext.instances.push(this);
  }
  createPeriodicWave = vi.fn(() => ({}));
  createGain(): FakeNode {
    const node = new FakeNode();
    this.gains.push(node);
    return node;
  }
  createOscillator(): FakeNode {
    const node = new FakeNode();
    this.oscillators.push(node);
    return node;
  }
}

describe('AudioService', () => {
  let service: AudioService;
  const gesture = (type = 'pointerdown') => document.dispatchEvent(new Event(type));
  const context = () => FakeAudioContext.instances[0];

  beforeEach(() => {
    localStorage.clear();
    FakeAudioContext.instances = [];
    vi.stubGlobal('AudioContext', FakeAudioContext);
    service = TestBed.inject(AudioService);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, 'audioSession');
  });

  describe('notes', () => {
    it('stays silent before the first gesture', () => {
      service.openSession().audio.playNote(440);
      expect(FakeAudioContext.instances).toHaveLength(0);
    });

    it('rises from silence and returns to it before stopping', () => {
      gesture();
      service.openSession().audio.playNote(440, 500);

      const [oscillator] = context().oscillators;
      const { events } = oscillator.target!.gain;
      expect(oscillator.frequency.events).toEqual([['set', 440, 10]]);
      expect(events[0]).toEqual(['set', 0, 10]);
      expect(events[1][0]).toBe('ramp');
      expect(events[1][1]).toBeGreaterThan(0);
      expect(events.at(-1)).toEqual(['ramp', 0, 10.5]);
      expect(oscillator.stop).toHaveBeenCalledWith(10.5);
      const times = events.map(([, , time]) => time);
      expect(times).toEqual([...times].sort((a, b) => a - b));
    });

    it('slides from one frequency to another, as gently as a note', () => {
      gesture();
      const session = service.openSession();
      session.audio.playNote(440, 300);
      session.audio.playSlide(200, 600, 300);
      const [note, slide] = context().oscillators;
      expect(slide.frequency.events).toEqual([
        ['set', 200, 10],
        ['decay', 600, 10.3],
      ]);
      expect(slide.target!.gain.events).toEqual(note.target!.gain.events);

      session.release();
      expect(slide.stop).toHaveBeenLastCalledWith(10.03);
      session.audio.playSlide(200, 600, 300);
      expect(context().oscillators).toHaveLength(2);
    });

    it('fades little by little, like a chime', () => {
      gesture();
      service.openSession().audio.playNote(440, 1000);
      const { events } = context().oscillators[0].target!.gain;
      const [, [, peak, attackEnd], [kind, decayed, decayEnd]] = events;
      expect(kind).toBe('decay');
      expect(decayed).toBeGreaterThan(0);
      expect(decayed).toBeLessThan(peak / 2);
      expect(decayEnd).toBeGreaterThan(attackEnd);
      expect(decayEnd).toBeLessThan(11);
    });

    it('shares one context and never saturates: the oldest note fades out', () => {
      gesture();
      gesture();
      const { audio } = service.openSession();
      for (let i = 0; i <= MAX_VOICES; i++) {
        audio.playNote(200 + i);
      }

      expect(FakeAudioContext.instances).toHaveLength(1);
      const [oldest, ...others] = context().oscillators;
      const fade = oldest.target!.target!;
      expect(fade.gain.events.at(-1)).toEqual(['ramp', 0, 10.03]);
      expect(oldest.stop).toHaveBeenLastCalledWith(10.03);
      others.forEach((oscillator) => expect(oscillator.stop).toHaveBeenCalledTimes(1));
      expect(oldest.target!.gain.events[1][1] * MAX_VOICES).toBeLessThan(1);
    });

    it('does not count finished notes', () => {
      gesture();
      const { audio } = service.openSession();
      for (let i = 0; i <= MAX_VOICES; i++) {
        audio.playNote(200 + i);
        context().oscillators[i].onended!();
      }
      context().oscillators.forEach(({ stop }) => expect(stop).toHaveBeenCalledTimes(1));
    });
  });

  describe('release', () => {
    it('stops the notes of this session only, then ignores new ones', () => {
      gesture();
      const session = service.openSession();
      const other = service.openSession();
      session.audio.playNote(440);
      other.audio.playNote(550);
      session.release();
      session.audio.playNote(660);

      const [released, kept] = context().oscillators;
      expect(released.stop).toHaveBeenLastCalledWith(10.03);
      expect(kept.stop).toHaveBeenCalledTimes(1);
      expect(context().oscillators).toHaveLength(2);
    });

    it('cuts notes at once while the context is interrupted', () => {
      gesture();
      const session = service.openSession();
      session.audio.playNote(440);
      const fade = context().oscillators[0].target!.target!;
      context().state = 'interrupted';
      session.release();
      expect(fade.disconnect).toHaveBeenCalled();
      expect(context().oscillators[0].stop).toHaveBeenLastCalledWith();
    });
  });

  describe('unlocking', () => {
    it.each(['suspended', 'interrupted'])('resumes a context that is %s', (state) => {
      gesture();
      context().state = state;
      context().resume.mockClear();
      gesture('touchend');
      expect(context().resume).toHaveBeenCalledTimes(1);
      gesture('touchend');
      expect(context().resume).toHaveBeenCalledTimes(1);
    });

    it('tries again at the next gesture after a refusal', async () => {
      gesture();
      context().state = 'interrupted';
      context().resume.mockClear();
      context().resume.mockRejectedValueOnce(new Error('refused'));
      gesture();
      await Promise.resolve();
      gesture();
      expect(context().resume).toHaveBeenCalledTimes(2);
    });

    it('asks for the playback session type when Safari offers it', () => {
      const audioSession = { type: 'auto' };
      Object.defineProperty(navigator, 'audioSession', { value: audioSession, configurable: true });
      gesture();
      expect(audioSession.type).toBe('playback');
    });

    it('works without the audioSession API', () => {
      expect('audioSession' in navigator).toBe(false);
      gesture();
      service.openSession().audio.playNote(440);
      expect(context().oscillators).toHaveLength(1);
    });
  });

  describe('volume', () => {
    const main = () => context().gains[0].gain;

    it('changes at once, notes being played included', () => {
      gesture();
      expect(main().value).toBe(1);
      service.setVolume(0.4);
      expect(service.volume()).toBe(0.4);
      expect(main().events.at(-1)).toEqual(['target', 0.4, 10]);
    });

    it('stays silent while the sound is off, then comes back', () => {
      gesture();
      service.toggleMuted();
      service.setVolume(0.4);
      expect(main().events.at(-1)).toEqual(['target', 0, 10]);
      service.toggleMuted();
      expect(main().events.at(-1)).toEqual(['target', 0.4, 10]);
    });

    it('is kept after the app is reopened', () => {
      service.setVolume(0.4);
      TestBed.resetTestingModule();
      service = TestBed.inject(AudioService);
      gesture();
      expect(main().value).toBe(0.4);
    });

    it('is never silent nor louder than the maximum', () => {
      service.setVolume(0);
      expect(service.volume()).toBe(0.1);
      service.setVolume(3);
      expect(service.volume()).toBe(1);
    });
  });

  describe('mute', () => {
    const volume = () => context().gains[0].gain;

    it('silences the main volume immediately and restores it', () => {
      gesture();
      service.toggleMuted();
      expect(service.muted()).toBe(true);
      expect(volume().events.at(-1)).toEqual(['target', 0, 10]);
      service.toggleMuted();
      expect(service.muted()).toBe(false);
      expect(volume().events.at(-1)).toEqual(['target', 1, 10]);
    });

    it('is still off after the app is reopened', () => {
      service.toggleMuted();
      TestBed.resetTestingModule();
      service = TestBed.inject(AudioService);
      expect(service.muted()).toBe(true);
      gesture();
      expect(volume().value).toBe(0);
    });

    it('applies to a context created later', () => {
      service.toggleMuted();
      gesture();
      expect(volume().value).toBe(0);
    });
  });
});
