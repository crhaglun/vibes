import type { Violations } from '$lib/types/index.js';

/**
 * Sumdoku rules, shared by server and browser.
 *
 * A board is a flat, row-major array of SIZE * SIZE cells.
 */

export const SIZE = 9;
const BOX = 3;

export interface Cell {
  /** The answer, or null while empty */
  value: number | null;
  /** Digits that the player considers possible */
  notes: number[];
}

export interface Cage {
  sum: number;
  /** Indexes of the cells, in ascending order */
  cells: number[];
}

const indexes = Array.from({ length: SIZE }, (_, i) => i);
export const rows = indexes.map((row) => indexes.map((col) => row * SIZE + col));
export const columns = indexes.map((col) => indexes.map((row) => row * SIZE + col));
export const boxes = indexes.map((box) =>
  indexes.map((i) => {
    const row = Math.floor(box / BOX) * BOX + Math.floor(i / BOX);
    const col = (box % BOX) * BOX + (i % BOX);
    return row * SIZE + col;
  })
);

/** Cells directly above, right of, below and left of a cell; null outside the board */
export function neighbours(index: number): (number | null)[] {
  const col = index % SIZE;
  return [
    index >= SIZE ? index - SIZE : null,
    col < SIZE - 1 ? index + 1 : null,
    index < SIZE * (SIZE - 1) ? index + SIZE : null,
    col > 0 ? index - 1 : null
  ];
}

/** Finds broken rules. A move that is legal so far is not reported, even if it leads to a dead end. */
export function findViolations(cages: Cage[], board: Cell[]): Violations {
  const cells = new Set<number>();
  const messages = new Set<string>();

  const report = (message: string, involved: number[]) => {
    messages.add(message);
    involved.forEach((index) => cells.add(index));
  };

  const groups = [
    ...rows.map((cells, i) => ({ cells, name: `row ${i + 1}` })),
    ...columns.map((cells, i) => ({ cells, name: `column ${i + 1}` })),
    ...boxes.map((cells, i) => ({ cells, name: `box ${i + 1}` })),
    ...cages.map(({ cells, sum }) => ({ cells, name: `the ${sum} cage` }))
  ];
  for (const group of groups) {
    for (let digit = 1; digit <= SIZE; digit++) {
      const matching = group.cells.filter((index) => board[index].value === digit);
      if (matching.length > 1) report(`More than one ${digit} in ${group.name}`, matching);
    }
  }

  for (const { sum, cells } of cages) {
    const total = cells.reduce((total, index) => total + (board[index].value ?? 0), 0);
    if (cells.every((index) => board[index].value !== null)) {
      if (total !== sum) report(`The ${sum} cage adds up to ${total}`, cells);
    } else if (total >= sum) {
      report(`The ${sum} cage is not full, but adds up to ${total}`, cells);
    }
  }

  return { cells, messages: [...messages] };
}
