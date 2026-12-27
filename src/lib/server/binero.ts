import { config } from '$lib/data/config.js';
import { SIZE, HALF, type BineroPuzzle, type Cell } from '$lib/games/binero.js';
import { shuffle } from './shuffle.js';

/**
 * Lines are handled as bitmasks, where bit i is the value of cell i.
 * These are all lines that are legal on their own: balanced, no three in a row.
 */
const FULL = (1 << SIZE) - 1;
const PATTERNS = Array.from({ length: 1 << SIZE }, (_, bits) => bits).filter(isLegalLine);

let cached: BineroPuzzle | null = null;

/**
 * Returns the puzzle of the day. The date is the only source of randomness, so
 * every server instance produces the same puzzle; the cache just saves work.
 */
export function getDailyBinero(now = new Date()): BineroPuzzle {
  // The "sv" locale formats dates as YYYY-MM-DD
  const date = now.toLocaleDateString('sv', { timeZone: config.games.timeZone });

  if (cached?.date !== date) {
    cached = { date, givens: generateGivens(`binero-${date}`) };
  }

  return cached;
}

function generateGivens(seed: string): Cell[] {
  const random = createRandom(seed);
  const givens = generateSolution(random);

  // Drop every clue that can be worked out from the remaining ones
  for (const index of shuffle(
    givens.map((_, i) => i),
    random
  )) {
    const value = givens[index];
    givens[index] = null;
    if (!solve(givens)) {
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
 * Solves a puzzle the way a person would: look at one row or column at a time,
 * and fill in the cells that have the same value in every legal way to finish it.
 * Returns null when that gets stuck.
 *
 * As it never guesses, succeeding also proves that the solution is unique.
 */
function solve(givens: Cell[]): Cell[] | null {
  const board = [...givens];
  let progress = true;

  while (progress) {
    progress = false;

    for (const [lineStep, cellStep] of [
      [SIZE, 1],
      [1, SIZE]
    ]) {
      const lines = Array.from({ length: SIZE }, (_, line) => {
        let known = 0;
        let ones = 0;
        for (let i = 0; i < SIZE; i++) {
          const cell = board[line * lineStep + i * cellStep];
          if (cell !== null) known |= 1 << i;
          if (cell === 1) ones |= 1 << i;
        }
        return { known, ones };
      });

      const completed = new Set(lines.filter((line) => line.known === FULL).map((line) => line.ones));

      lines.forEach(({ known, ones }, line) => {
        if (known === FULL) return;

        let alwaysOne = FULL;
        let everOne = 0;
        for (const pattern of PATTERNS) {
          if ((pattern & known) === ones && !completed.has(pattern)) {
            alwaysOne &= pattern;
            everOne |= pattern;
          }
        }

        for (let i = 0; i < SIZE; i++) {
          const bit = 1 << i;
          if (known & bit) continue;
          if (alwaysOne & bit || !(everOne & bit)) {
            board[line * lineStep + i * cellStep] = alwaysOne & bit ? 1 : 0;
            progress = true;
          }
        }
      });
    }
  }

  return board.includes(null) ? null : board;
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

/** Seedable replacement for Math.random: FNV-1a hash feeding a mulberry32 generator */
function createRandom(seed: string): () => number {
  let state = 0x811c9dc5;
  for (const char of seed) {
    state = Math.imul(state ^ char.charCodeAt(0), 0x01000193);
  }

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
