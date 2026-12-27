<script lang="ts">
  import { onMount } from 'svelte';
  import { SIZE, findViolations, isSolved } from '$lib/games/binero.js';
  import BineroTile from './BineroTile.svelte';

  /** The puzzle to play, see BineroPuzzle */
  export let puzzle;

  const STORAGE_KEY = 'binero';
  const NO_VIOLATIONS = { cells: new Set(), messages: [] };

  let board = puzzle.givens;
  let history = [];
  // Broken rules, found when the player asks for a check
  let violations = NO_VIOLATIONS;
  let checkedOk = false;

  $: solved = isSolved(board);
  $: full = !board.includes(null);
  $: hasMoves = board.some((cell, index) => cell !== puzzle.givens[index]);

  onMount(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      // Only resume if it is the very same puzzle
      if (saved && JSON.stringify(saved.givens) === JSON.stringify(puzzle.givens)) {
        board = saved.board;
      }
    } catch (error) {
      console.error('[Binero] Error reading saved game:', error);
    }
  });

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ givens: puzzle.givens, board }));
    } catch (error) {
      console.error('[Binero] Error saving game:', error);
    }
  }

  function setBoard(next) {
    board = next;
    save();

    // Found mistakes disappear once fixed, but new ones wait for the next check
    const current = findViolations(board);
    violations = {
      cells: new Set([...violations.cells].filter((index) => current.cells.has(index))),
      messages: violations.messages.filter((message) => current.messages.includes(message))
    };
    checkedOk = false;
  }

  function check() {
    violations = findViolations(board);
    checkedOk = violations.messages.length === 0;
  }

  function play(next) {
    history = [...history, board];
    setBoard(next);
  }

  function cycleCell(index) {
    if (solved || puzzle.givens[index] !== null) return;
    const cell = board[index];
    const value = cell === null ? 0 : cell === 0 ? 1 : null;
    play(board.map((current, i) => (i === index ? value : current)));
  }

  function undo() {
    const previous = history[history.length - 1];
    history = history.slice(0, -1);
    setBoard(previous);
  }

  function restart() {
    // Can be undone, so there is no need for an "are you sure?"
    play(puzzle.givens);
  }

  function describe(index, cell, given, mistake) {
    const position = `Row ${Math.floor(index / SIZE) + 1}, column ${(index % SIZE) + 1}`;
    return `${position}: ${cell ?? 'empty'}${given ? ', given' : ''}${mistake ? ', breaks a rule' : ''}`;
  }
</script>

<div class="binero">
  <div class="grid" role="group" aria-label="Binero board" style="--size: {SIZE}">
    {#each board as cell, index (index)}
      {@const given = puzzle.givens[index] !== null}
      {@const mistake = violations.cells.has(index)}
      <button
        class="cell"
        aria-label={describe(index, cell, given, mistake)}
        aria-disabled={given || solved}
        on:click={() => cycleCell(index)}
      >
        <BineroTile value={cell} {given} {mistake} {solved} />
      </button>
    {/each}
  </div>

  <div class="status" role="status">
    {#if solved}
      <p class="success">Solved! 🌸 A new puzzle arrives tomorrow.</p>
    {:else if violations.messages.length}
      {#each violations.messages.slice(0, 2) as message (message)}
        <p>{message}</p>
      {/each}
      {#if violations.messages.length > 2}
        <p>…and {violations.messages.length - 2} more</p>
      {/if}
    {:else if checkedOk}
      <p>No broken rules so far 👍</p>
    {:else if full}
      <p>Not quite right yet. Try Check to see why.</p>
    {/if}
  </div>

  <div class="controls">
    <button class="control" disabled={!history.length} on:click={undo}>
      <span aria-hidden="true">↶</span> Undo
    </button>
    <button class="control" disabled={!hasMoves} on:click={restart}>
      <span aria-hidden="true">↻</span> Restart
    </button>
    <button class="control" disabled={!hasMoves || solved} on:click={check}>
      <span aria-hidden="true">✓</span> Check
    </button>
  </div>
</div>

<style>
  .binero {
    max-width: 520px;
    margin: 0 auto;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(var(--size), minmax(0, 1fr));
    gap: 4px;
  }

  .cell {
    font-size: clamp(1rem, 4.5vw, 1.4rem);
    user-select: none;
    /* No double-tap zoom when tapping quickly */
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .cell[aria-disabled='true'] {
    cursor: default;
  }

  /* Reserve room for the messages, so that the page does not jump around */
  .status {
    min-height: 5rem;
    padding: var(--spacing-sm) 0;
    text-align: center;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }

  .status p {
    line-height: var(--line-height-normal);
  }

  .status .success {
    font-size: var(--font-size-lg);
    font-weight: 600;
    color: var(--text-primary);
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--spacing-sm);
  }

  .control {
    padding: var(--spacing-sm) var(--spacing-md);
    border: 2px solid var(--pastel-lavender);
    border-radius: 999px;
    color: var(--text-primary);
    font-weight: 600;
    white-space: nowrap;
    touch-action: manipulation;
  }

  .control:disabled {
    opacity: 0.45;
    cursor: default;
  }
</style>
