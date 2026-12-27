<script lang="ts">
  import { SIZE, findViolations, neighbours } from '$lib/games/sumdoku.js';
  import Game from './Game.svelte';
  import SumdokuCell from './SumdokuCell.svelte';

  /** The puzzle of the day, with its cages */
  export let puzzle;

  const digits = Array.from({ length: SIZE }, (_, i) => i + 1);
  const cageOf = Array.from({ length: SIZE * SIZE }, (_, index) =>
    puzzle.cages.find(({ cells }) => cells.includes(index))
  );

  // A cage of one cell gives away its digit
  const isGiven = (index) => cageOf[index].cells.length === 1;
  const start = cageOf.map((cage, index) => ({ value: isGiven(index) ? cage.sum : null, notes: [] }));

  // More than one cell can be selected while taking notes
  let selected = [];
  let noting = false;

  const isFull = (board) => board.every(({ value }) => value !== null);

  function toggleNoting() {
    noting = !noting;
    selected = selected.slice(-1);
  }

  function startDrag(event) {
    if (!noting) return;
    selected = [];
    drag(event);
  }

  function drag({ buttons, clientX, clientY }) {
    if (!noting || !buttons) return;
    // Touch events keep going to the cell where the drag began, so look up the current one
    const cell = document.elementFromPoint(clientX, clientY)?.closest('[data-index]');
    const index = Number(cell?.dataset.index);
    if (cell && !isGiven(index) && !selected.includes(index)) selected = [...selected, index];
  }

  /** Stops the page from scrolling in browsers where touch-action is not enough */
  function keepStill(event) {
    if (noting) event.preventDefault();
  }

  /** Entering the same digit again removes it */
  const toggleValue = (digit) => (cell) => ({ ...cell, value: cell.value === digit ? null : digit });

  /** Adds the note to all cells, or removes it from all if any of them has it */
  const toggleNote = (digit, isNoted) => (cell) => {
    const others = cell.notes.filter((note) => note !== digit);
    return { ...cell, notes: isNoted ? others : [...others, digit] };
  };

  function describe(index, { value, notes }, mistake) {
    const position = `Row ${Math.floor(index / SIZE) + 1}, column ${(index % SIZE) + 1}`;
    const content = value ?? (notes.length ? `notes ${notes.join(' ')}` : 'empty');
    const cage = isGiven(index) ? 'given' : `in a ${cageOf[index].sum} cage`;
    return `${position}: ${content}, ${cage}${mistake ? ', breaks a rule' : ''}`;
  }
</script>

<Game
  name="sumdoku"
  {puzzle}
  {start}
  {isFull}
  findViolations={(board) => findViolations(puzzle.cages, board)}
  let:board
  let:solved
  let:mistakes
  let:update
>
  {@const empty = selected.filter((index) => board[index].value === null)}
  {@const targets = noting ? empty : selected}
  <div
    class="grid"
    class:noting
    role="group"
    aria-label="Sumdoku board"
    on:pointerdown={startDrag}
    on:pointermove={drag}
    on:touchmove|nonpassive={keepStill}
  >
    {#each board as cell, index (index)}
      {@const cage = cageOf[index]}
      {@const given = isGiven(index)}
      {@const mistake = mistakes.has(index)}
      <button
        data-index={index}
        aria-label={describe(index, cell, mistake)}
        aria-disabled={given || solved}
        aria-pressed={selected.includes(index)}
        on:click={() => given || noting || (selected = [index])}
      >
        <SumdokuCell
          {...cell}
          sum={!given && index === cage.cells[0] ? cage.sum : null}
          edges={neighbours(index).map((neighbour) => !given && !cage.cells.includes(neighbour))}
          selected={selected.includes(index) && !solved}
          {given}
          {mistake}
          {solved}
        />
      </button>
    {/each}
  </div>

  <div class="pad">
    {#each digits as digit (digit)}
      {@const isNoted = empty.some((index) => board[index].notes.includes(digit))}
      <button
        disabled={!targets.length || solved}
        aria-pressed={isNoted}
        on:click={() => update(targets, noting ? toggleNote(digit, isNoted) : toggleValue(digit))}
      >
        {digit}
      </button>
    {/each}
    <button class="toggle" aria-pressed={noting} on:click={toggleNoting}>
      <span aria-hidden="true">✎</span> Notes
    </button>
  </div>
</Game>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(9, minmax(0, 1fr));
    border: 2px solid var(--text-secondary);
    border-radius: 8px;
    overflow: hidden;
  }

  /* Dragging selects cells instead of scrolling the page */
  .grid.noting {
    touch-action: none;
  }

  button {
    -webkit-user-select: none;
    user-select: none;
    /* No double-tap zoom when tapping quickly */
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .grid button {
    border: 0 solid rgba(128, 128, 128, 0.35);
    border-width: 0 1px 1px 0;
    font-size: clamp(1.1rem, 5vw, 1.6rem);
  }

  /* Lines between the boxes */
  .grid button:nth-child(9n + 3),
  .grid button:nth-child(9n + 6) {
    border-right: 2px solid var(--text-secondary);
  }

  .grid button:nth-child(n + 19):nth-child(-n + 27),
  .grid button:nth-child(n + 46):nth-child(-n + 54) {
    border-bottom: 2px solid var(--text-secondary);
  }

  .grid button[aria-disabled='true'] {
    cursor: default;
  }

  .pad {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: var(--spacing-xs);
    margin-top: var(--spacing-md);
  }

  .pad button {
    padding: var(--spacing-sm) 0;
    border: 2px solid var(--pastel-lavender);
    border-radius: 8px;
    color: var(--text-primary);
    font-size: var(--font-size-lg);
    font-weight: 600;
  }

  .pad button:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .pad .toggle {
    font-size: 0.75rem;
  }

  .pad button[aria-pressed='true'] {
    background: var(--pastel-lavender);
    color: #2d3748;
  }
</style>
