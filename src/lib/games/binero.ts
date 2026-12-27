/**
 * Binero rules, shared by server and browser.
 *
 * A board is a flat, row-major array of SIZE * SIZE cells.
 */

export const SIZE = 10;
export const HALF = SIZE / 2;

export type Cell = 0 | 1 | null;

export interface BineroPuzzle {
  /** Calendar date the puzzle belongs to, as YYYY-MM-DD */
  date: string;
  givens: Cell[];
}

export interface Violations {
  /** Indexes of all cells involved in a broken rule */
  cells: Set<number>;
  /** One human-readable explanation per broken rule */
  messages: string[];
}

const indexes = Array.from({ length: SIZE }, (_, i) => i);
const rows = indexes.map((row) => indexes.map((col) => row * SIZE + col));
const columns = indexes.map((col) => indexes.map((row) => row * SIZE + col));

/** Finds broken rules. A move that is legal so far is not reported, even if it leads to a dead end. */
export function findViolations(board: Cell[]): Violations {
  const cells = new Set<number>();
  const messages = new Set<string>();

  const report = (message: string, involved: number[]) => {
    messages.add(message);
    involved.forEach((index) => cells.add(index));
  };

  for (const [name, lines] of [
    ['row', rows],
    ['column', columns]
  ] as const) {
    const completed = new Map<string, number>();

    lines.forEach((line, lineIndex) => {
      const label = `${name} ${lineIndex + 1}`;

      for (let i = 0; i + 2 < SIZE; i++) {
        const triple = line.slice(i, i + 3);
        const value = board[triple[0]];
        if (value !== null && triple.every((index) => board[index] === value)) {
          report(`More than two ${value}s next to each other in ${label}`, triple);
        }
      }

      for (const value of [0, 1]) {
        const matching = line.filter((index) => board[index] === value);
        if (matching.length > HALF) {
          report(`More than ${HALF} ${value}s in ${label}`, matching);
        }
      }

      if (line.every((index) => board[index] !== null)) {
        const key = line.map((index) => board[index]).join('');
        const twin = completed.get(key);
        if (twin === undefined) {
          completed.set(key, lineIndex);
        } else {
          report(`${name === 'row' ? 'Rows' : 'Columns'} ${twin + 1} and ${lineIndex + 1} are identical`, [
            ...lines[twin],
            ...line
          ]);
        }
      }
    });
  }

  return { cells, messages: [...messages] };
}

/** Any full board that follows the rules counts as solved. */
export function isSolved(board: Cell[]): boolean {
  return board.every((cell) => cell !== null) && findViolations(board).messages.length === 0;
}
