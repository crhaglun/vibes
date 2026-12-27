import { config } from '$lib/data/config.js';
import { createRandom } from './random.js';

/**
 * Makes a function that returns the puzzle of the day. The name and date are the
 * only source of randomness, so every server instance produces the same puzzle;
 * the cache just saves work.
 */
export function daily<T>(name: string, generate: (random: () => number) => T) {
  let cached: (T & { date: string }) | null = null;

  return (now = new Date()) => {
    // The "sv" locale formats dates as YYYY-MM-DD
    const date = now.toLocaleDateString('sv', { timeZone: config.games.timeZone });
    if (cached?.date !== date) {
      cached = { date, ...generate(createRandom(`${name}-${date}`)) };
    }
    return cached;
  };
}
