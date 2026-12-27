<script lang="ts">
  import { SIZE, findViolations } from '$lib/games/binero.js';
  import BineroTile from './BineroTile.svelte';
  import Game from './Game.svelte';

  /** The puzzle of the day, with the given cells */
  export let puzzle;

  const isFull = (board) => !board.includes(null);

  /** Tapping goes from empty to 0, to 1 and back to empty */
  function next(cell) {
    if (cell === null) return 0;
    return cell === 0 ? 1 : null;
  }

  function describe(index, cell, given, mistake) {
    const position = `Row ${Math.floor(index / SIZE) + 1}, column ${(index % SIZE) + 1}`;
    return `${position}: ${cell ?? 'empty'}${given ? ', given' : ''}${mistake ? ', breaks a rule' : ''}`;
  }
</script>

<Game
  name="binero"
  {puzzle}
  start={puzzle.givens}
  {isFull}
  {findViolations}
  let:board
  let:solved
  let:mistakes
  let:setCell
>
  <div class="grid" role="group" aria-label="Binero board" style="--size: {SIZE}">
    {#each board as cell, index (index)}
      {@const given = puzzle.givens[index] !== null}
      {@const mistake = mistakes.has(index)}
      <button
        aria-label={describe(index, cell, given, mistake)}
        aria-disabled={given || solved}
        on:click={() => given || setCell(index, next(cell))}
      >
        <BineroTile value={cell} {given} {mistake} {solved} />
      </button>
    {/each}
  </div>
</Game>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(var(--size), minmax(0, 1fr));
    gap: 4px;
  }

  button {
    font-size: clamp(1rem, 4.5vw, 1.4rem);
    user-select: none;
    /* No double-tap zoom when tapping quickly */
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  button[aria-disabled='true'] {
    cursor: default;
  }
</style>
