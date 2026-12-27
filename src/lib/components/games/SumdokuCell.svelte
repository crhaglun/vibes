<script lang="ts">
  /** 1 to 9, or null */
  export let value = null;
  export let notes = [];
  /** Only shown in the first cell of a cage */
  export let sum = null;
  /** Whether the cage ends at the top, right, bottom and left of this cell */
  export let edges = [false, false, false, false];
  export let given = false;
  export let selected = false;
  export let mistake = false;
  export let solved = false;

  const perEdge = (edges, size) => edges.map((edge) => (edge ? size : '0')).join(' ');
</script>

<span class="cell" class:given class:selected class:mistake class:solved>
  <span class="cage" style:inset={perEdge(edges, '2px')} style:border-width={perEdge(edges, '1px')} />
  {#if sum}
    <span class="sum">{sum}</span>
  {/if}
  {#if value}
    {value}
  {:else}
    <span class="notes">
      {#each notes as note (note)}
        <span style:grid-area="{Math.ceil(note / 3)} / {((note - 1) % 3) + 1}">{note}</span>
      {/each}
    </span>
  {/if}
</span>

<style>
  .cell {
    --ink: #2d3748;
    position: relative;
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-primary);
    line-height: 1;
  }

  .cage {
    position: absolute;
    border: 0 dashed var(--text-secondary);
  }

  .sum {
    position: absolute;
    top: 4px;
    left: 4px;
    font-size: 0.45em;
    font-weight: 600;
  }

  .notes {
    position: absolute;
    inset: 36% 8% 4%;
    display: grid;
    grid-template: repeat(3, minmax(0, 1fr)) / repeat(3, 1fr);
    place-items: center;
    font-size: 0.45em;
  }

  .given {
    background: var(--pastel-blue);
    color: var(--ink);
    font-weight: 700;
  }

  .solved:not(.given) {
    background: var(--pastel-mint);
    color: var(--ink);
  }

  .selected {
    background: var(--pastel-lavender);
    color: var(--ink);
  }

  .mistake {
    background: #c53030;
    color: #ffffff;
  }
</style>
