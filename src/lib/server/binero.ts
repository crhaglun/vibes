import { SIZE, HALF, rows, columns, type Cell } from '$lib/games/binero.js';
import { daily } from './daily.js';
import { shuffle } from './random.js';

/**
 * Lines are handled as bitmasks, where bit i is the value of cell i.
 * These are all lines that are legal on their own: balanced, no three in a row.
 */
const FULL = (1 << SIZE) - 1;
const PATTERNS = Array.from({ length: 1 << SIZE }, (_, bits) => bits).filter(isLegalLine);

export const getDailyBinero = daily('binero', (random) => ({ givens: generateGivens(random) }));

function generateGivens(random: () => number): Cell[] {
  const givens = generateSolution(random);

  // Drop every clue that can be worked out from the remaining ones
  for (const index of shuffle(
    givens.map((_, i) => i),
    random
  )) {
    const value = givens[index];
    givens[index] = null;
    if (!isSolvable(givens)) {
      givens[index] = value;
    }
  }

  return givens;
}

function generateSolution(random: () => number): Cell[] {
  const rows: number[] = [];

  const fits = (candidate: number): boolean => {
    if (rows.includes(candidate)) return false;

    const next = [...rows, candidate];
    const [a, b, c] = next.slice(-3);
    if (next.length >= 3 && ((a & b & c) !== 0 || ((a | b | c) & FULL) !== FULL)) return false;

    const columns = transpose(next);
    const balanced = columns.every((column) => {
      const ones = countBits(column);
      return ones <= HALF && next.length - ones <= HALF;
    });

    return balanced && (next.length < SIZE || new Set(columns).size === SIZE);
  };

  const fill = (): boolean => {
    if (rows.length === SIZE) return true;

    for (const candidate of shuffle(PATTERNS, random)) {
      if (!fits(candidate)) continue;
      rows.push(candidate);
      if (fill()) return true;
      rows.pop();
    }

    return false;
  };

  fill();
  return rows.flatMap((row) => Array.from({ length: SIZE }, (_, i) => ((row >> i) & 1) as Cell));
}

/**
 * Solves a puzzle the way a person would: look for a cell in a row or column
 * where one of the values can't go, and fill in the other.
 *
 * As it never guesses, succeeding also proves that the solution is unique.
 */
function isSolvable(givens: Cell[]): boolean {
  const board = [...givens];
  let progress = true;

  while (progress) {
    progress = false;
    for (const line of [...rows, ...columns]) {
      for (const index of line.filter((index) => board[index] === null)) {
        for (const value of [0, 1] as const) {
          if (fits(value, index, line, board)) continue;
          board[index] = value ? 0 : 1;
          progress = true;
          break;
        }
      }
    }
  }

  return !board.includes(null);
}

/** Tries a value in an empty cell. If it is the last of its kind in the line, the other value must fit in the rest. */
function fits(value: 0 | 1, index: number, line: number[], board: Cell[]): boolean {
  let cells = line.map((other) => (other === index ? value : board[other]));
  const count = cells.filter((cell) => cell === value).length;
  if (count > HALF) return false;
  if (count === HALF) cells = cells.map((cell) => cell ?? (value ? 0 : 1));
  return !cells.some((cell, i) => cell !== null && cell === cells[i + 1] && cell === cells[i + 2]);
}

function isLegalLine(bits: number): boolean {
  const zeros = ~bits & FULL;
  return countBits(bits) === HALF && !(bits & (bits >> 1) & (bits >> 2)) && !(zeros & (zeros >> 1) & (zeros >> 2));
}

function countBits(bits: number): number {
  let count = 0;
  for (; bits; bits &= bits - 1) count++;
  return count;
}

function transpose(rows: number[]): number[] {
  return Array.from({ length: SIZE }, (_, col) =>
    rows.reduce((column, row, i) => column | (((row >> col) & 1) << i), 0)
  );
}
