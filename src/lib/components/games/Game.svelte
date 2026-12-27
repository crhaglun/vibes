<script lang="ts">
  import { onMount } from 'svelte';

  /** Unique name, used for saving */
  export let name;
  /** The puzzle to play, as sent by the server */
  export let puzzle;
  /** The board before the first move: an array of cells, never modified in place */
  export let start;
  /** Whether all cells of a board are filled in */
  export let isFull;
  /** Finds the broken rules of a board, see Violations */
  export let findViolations;

  const NO_VIOLATIONS = { cells: new Set(), messages: [] };

  let board = start;
  let history = [];
  // Broken rules, found when the player asks for a check
  let violations = NO_VIOLATIONS;
  let checkedOk = false;

  $: full = isFull(board);
  // Any full board that follows the rules counts as solved
  $: solved = full && findViolations(board).messages.length === 0;
  $: hasMoves = !isSame(board, start);

  onMount(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(name));
      if (saved && isSame(saved.puzzle, puzzle)) board = saved.board;
    } catch (error) {
      console.error(`[${name}] Error reading saved game:`, error);
    }
  });

  function isSame(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  function setBoard(next) {
    board = next;

    try {
      localStorage.setItem(name, JSON.stringify({ puzzle, board }));
    } catch (error) {
      console.error(`[${name}] Error saving game:`, error);
    }

    // Found mistakes disappear once fixed, but new ones wait for the next check
    const current = findViolations(board);
    violations = {
      cells: new Set([...violations.cells].filter((index) => current.cells.has(index))),
      messages: violations.messages.filter((message) => current.messages.includes(message))
    };
    checkedOk = false;
  }

  function play(next) {
    history = [...history, board];
    setBoard(next);
  }

  /** Changes some of the cells, as one move */
  function update(indexes, change) {
    if (!solved) play(board.map((cell, index) => (indexes.includes(index) ? change(cell) : cell)));
  }

  function undo() {
    const previous = history[history.length - 1];
    history = history.slice(0, -1);
    setBoard(previous);
  }

  function restart() {
    // Can be undone, so there is no need for an "are you sure?"
    play(start);
  }

  function check() {
    violations = findViolations(board);
    checkedOk = violations.messages.length === 0;
  }
</script>

<slot {board} {solved} mistakes={violations.cells} {update} />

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
  <button disabled={!history.length} on:click={undo}><span aria-hidden="true">↶</span> Undo</button>
  <button disabled={!hasMoves} on:click={restart}><span aria-hidden="true">↻</span> Restart</button>
  <button disabled={!hasMoves || solved} on:click={check}><span aria-hidden="true">✓</span> Check</button>
</div>

<style>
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

  button {
    padding: var(--spacing-sm) var(--spacing-md);
    border: 2px solid var(--pastel-lavender);
    border-radius: 999px;
    color: var(--text-primary);
    font-weight: 600;
    white-space: nowrap;
    touch-action: manipulation;
  }

  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
</style>
