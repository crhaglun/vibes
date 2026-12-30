import { SIZE, rows, columns, boxes, neighbours, type Cage } from '$lib/games/sumdoku.js';
import { daily } from './daily.js';
import { shuffle } from './random.js';

type Random = () => number;

// Small cages are more common, as puzzles with many big ones can rarely be solved
const CAGE_SIZES = [2, 2, 3, 4];
const MAX_CAGE = Math.max(...CAGE_SIZES);
const DIGITS = Array.from({ length: SIZE }, (_, i) => i + 1);
const HOUSES = [...rows, ...columns, ...boxes];
const HOUSE_SUM = (SIZE * (SIZE + 1)) / 2;

/** Sets of digits are handled as bitmasks, where bit d - 1 is digit d. */
const FULL = (1 << SIZE) - 1;
const SUMS = Array.from({ length: FULL + 1 }, (_, mask) =>
  DIGITS.reduce((sum, digit) => (mask & bit(digit) ? sum + digit : sum), 0)
);

export const getDailySumdoku = daily('sumdoku', (random) => ({ cages: generateCages(random) }));

/** Draws new puzzles until one can be solved without giving away any digits. */
function generateCages(random: Random): Cage[] {
  for (;;) {
    const solution = generateSolution(random);
    const cages = drawCages(solution, random).map((cells) => ({
      sum: cells.reduce((sum, cell) => sum + solution[cell], 0),
      cells: cells.sort((a, b) => a - b)
    }));
    if (cages.every(({ cells }) => cells.length > 1) && solve(cages).every(isSingle)) return cages;
  }
}

function generateSolution(random: Random): number[] {
  const board = Array<number>(SIZE * SIZE).fill(0);

  const fill = (index: number): boolean => {
    if (index === board.length) return true;
    const houses = HOUSES.filter((house) => house.includes(index));

    for (const digit of shuffle(DIGITS, random)) {
      if (houses.some((house) => house.some((cell) => board[cell] === digit))) continue;
      board[index] = digit;
      if (fill(index + 1)) return true;
    }

    board[index] = 0;
    return false;
  };

  fill(0);
  return board;
}

/** Divides the board into random connected cages without repeated digits. A few cells may end up alone. */
function drawCages(solution: number[], random: Random): number[][] {
  const cages: number[][] = [];
  const free = new Set(solution.keys());
  const fits = (cell: number, cage: number[]) => cage.every((other) => solution[other] !== solution[cell]);

  for (const start of shuffle([...free], random)) {
    if (!free.delete(start)) continue;
    const cage = [start];
    const [size] = shuffle(CAGE_SIZES, random);

    while (cage.length < size) {
      const options = cage
        .flatMap(neighbours)
        .filter((cell): cell is number => cell !== null && free.has(cell) && fits(cell, cage));
      if (!options.length) break;

      const [next] = shuffle(options, random);
      free.delete(next);
      cage.push(next);
    }

    // A cell without free neighbours joins a cage next to it instead
    const nearby = cages.find(
      (other) => other.length < MAX_CAGE && fits(start, other) && other.flatMap(neighbours).includes(start)
    );
    if (cage.length === 1 && nearby) nearby.push(start);
    else cages.push(cage);
  }

  return cages;
}

/**
 * Solves a puzzle the way a person would: look at one row, column, box or cage
 * at a time, and rule out the digits that fit in no legal way to fill it.
 * Returns the remaining digits of every cell.
 *
 * As it never guesses, ending up with one digit per cell also proves that the
 * solution is unique.
 */
function solve(cages: Cage[]): number[] {
  const candidates = Array<number>(SIZE * SIZE).fill(FULL);

  // Cells outside the cages that fit completely in a house must make up the rest of its sum
  const leftovers = HOUSES.map((house) => {
    const inside = cages.filter(({ cells }) => cells.every((cell) => house.includes(cell)));
    return {
      sum: inside.reduce((sum, cage) => sum - cage.sum, HOUSE_SUM),
      cells: house.filter((cell) => !inside.some(({ cells }) => cells.includes(cell)))
    };
  });
  const groups = [...cages, ...leftovers, ...HOUSES.map((cells) => ({ sum: HOUSE_SUM, cells }))];

  let progress = true;
  while (progress) {
    progress = false;
    for (const group of groups) {
      if (narrow(group, candidates)) progress = true;
    }
  }
  return candidates;
}

/** Keeps only the digits that are part of some way to reach the sum without repeating a digit. */
function narrow({ sum, cells }: Cage, candidates: number[]): boolean {
  // All sets of digits that the first n cells can hold
  const reachable = [new Set([0])];
  for (const cell of cells) {
    const next = new Set<number>();
    for (const used of reachable[reachable.length - 1]) {
      for (const digit of DIGITS) {
        if (candidates[cell] & ~used & bit(digit)) next.add(used | bit(digit));
      }
    }
    reachable.push(next);
  }

  // Walk back from the sets with the right sum, to see which digits lead there
  let progress = false;
  let valid = new Set([...reachable[cells.length]].filter((used) => SUMS[used] === sum));
  for (let i = cells.length - 1; i >= 0; i--) {
    const previous = new Set<number>();
    let possible = 0;
    for (const used of valid) {
      for (const digit of DIGITS) {
        if (used & candidates[cells[i]] & bit(digit) && reachable[i].has(used ^ bit(digit))) {
          possible |= bit(digit);
          previous.add(used ^ bit(digit));
        }
      }
    }
    if (possible !== candidates[cells[i]]) {
      candidates[cells[i]] = possible;
      progress = true;
    }
    valid = previous;
  }
  return progress;
}

function bit(digit: number): number {
  return 1 << (digit - 1);
}

function isSingle(mask: number): boolean {
  return (mask & (mask - 1)) === 0;
}
