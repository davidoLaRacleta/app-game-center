/** Everything here is in CSS pixels. */
export interface CardGrid {
  readonly columns: number;
  /** Side of a card: cards are square. */
  readonly size: number;
  /** Centers of the cards, row by row. */
  readonly centers: readonly { readonly x: number; readonly y: number }[];
}

/** Room for the home and sound buttons, safe area of the iPad included. */
export const TOP_BAND = 112;
export const MARGIN = 24;
/** Gap between cards, compared with their size. */
const GAP_RATIO = 0.1;
const MAX_SIZE = 260;

/** Finds the full rows of cards that make the cards as large as possible. */
export function layOutCards(count: number, width: number, height: number): CardGrid {
  const areaWidth = width - 2 * MARGIN;
  const areaHeight = height - TOP_BAND - MARGIN;

  let columns = 1;
  let size = 0;
  for (let candidate = 1; candidate <= count; candidate++) {
    if (count % candidate === 0) {
      const rows = count / candidate;
      const candidateSize = Math.min(
        areaWidth / spread(candidate),
        areaHeight / spread(rows),
        MAX_SIZE,
      );
      if (candidateSize > size) {
        columns = candidate;
        size = candidateSize;
      }
    }
  }

  const step = size * (1 + GAP_RATIO);
  const rows = count / columns;
  const left = width / 2 - ((columns - 1) * step) / 2;
  const top = TOP_BAND + areaHeight / 2 - ((rows - 1) * step) / 2;
  const centers = Array.from({ length: count }, (_, index) => ({
    x: left + (index % columns) * step,
    y: top + Math.floor(index / columns) * step,
  }));
  return { columns, size, centers };
}

/** Length of a line of cards with its gaps, for cards of size 1. */
function spread(cards: number): number {
  return cards + (cards - 1) * GAP_RATIO;
}

/**
 * Index reached from another one with an arrow key. Stays in place at the edges.
 * Returns undefined for any other key.
 */
export function moveInGrid(
  key: string,
  index: number,
  columns: number,
  count: number,
): number | undefined {
  const column = index % columns;
  switch (key) {
    case 'ArrowLeft':
      return column > 0 ? index - 1 : index;
    case 'ArrowRight':
      return column < columns - 1 && index + 1 < count ? index + 1 : index;
    case 'ArrowUp':
      return index >= columns ? index - columns : index;
    case 'ArrowDown':
      return index + columns < count ? index + columns : index;
    default:
      return undefined;
  }
}
