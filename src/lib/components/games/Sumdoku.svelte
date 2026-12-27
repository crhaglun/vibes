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

  let selected = null;
  let noting = false;

  const isFull = (board) => board.every(({ value }) => value !== null);

  /** Entering the same digit again removes it */
  function enter(digit, { value, notes }) {
    if (!noting) return { value: value === digit ? null : digit, notes };
    return { value: null, notes: notes.includes(digit) ? notes.filter((note) => note !== digit) : [...notes, digit] };
  }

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
  let:setCell
>
  <div class="grid" role="group" aria-label="Sumdoku board">
    {#each board as cell, index (index)}
      {@const cage = cageOf[index]}
      {@const given = isGiven(index)}
      {@const mistake = mistakes.has(index)}
      <button
        aria-label={describe(index, cell, mistake)}
        aria-disabled={given || solved}
        aria-pressed={index === selected}
        on:click={() => given || (selected = index)}
      >
        <SumdokuCell
          {...cell}
          sum={!given && index === cage.cells[0] ? cage.sum : null}
          edges={neighbours(index).map((neighbour) => !given && !cage.cells.includes(neighbour))}
          selected={index === selected && !solved}
          {given}
          {mistake}
          {solved}
        />
      </button>
    {/each}
  </div>

  <div class="pad">
    {#each digits as digit (digit)}
      <button disabled={selected === null || solved} on:click={() => setCell(selected, enter(digit, board[selected]))}>
        {digit}
      </button>
    {/each}
    <button class="noting" aria-pressed={noting} on:click={() => (noting = !noting)}>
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

  button {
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

  .pad .noting {
    font-size: 0.75rem;
  }

  .noting[aria-pressed='true'] {
    background: var(--pastel-lavender);
    color: #2d3748;
  }
</style>
