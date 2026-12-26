export type NoteSymbol =
  'circle' | 'square' | 'triangle' | 'star' | 'heart' | 'diamond' | 'cross' | 'moon';

export interface Note {
  readonly id: string;
  /** French name, shown on the card. */
  readonly name: string;
  /** In hertz. */
  readonly frequency: number;
  readonly color: number;
  readonly symbol: NoteSymbol;
}

/** C major scale, from low to high. A note looks the same in every mode of the game. */
export const NOTES = [
  { id: 'c4', name: 'do', frequency: 261.63, color: 0xd62839, symbol: 'circle' },
  { id: 'd4', name: 'ré', frequency: 293.66, color: 0xe8590c, symbol: 'square' },
  { id: 'e4', name: 'mi', frequency: 329.63, color: 0xb7850b, symbol: 'triangle' },
  { id: 'f4', name: 'fa', frequency: 349.23, color: 0x2b8a3e, symbol: 'star' },
  { id: 'g4', name: 'sol', frequency: 392, color: 0x0b8793, symbol: 'heart' },
  { id: 'a4', name: 'la', frequency: 440, color: 0x1c64d1, symbol: 'diamond' },
  { id: 'b4', name: 'si', frequency: 493.88, color: 0x7c3aed, symbol: 'cross' },
  { id: 'c5', name: 'do', frequency: 523.25, color: 0xc2255c, symbol: 'moon' },
] as const satisfies readonly Note[];

/** Without fa and si: the others are at least a tone apart, easier for young ears. */
export const SPACED_NOTES: readonly Note[] = NOTES.filter(({ id }) => id !== 'f4' && id !== 'b4');
