<script lang="ts">
  import Binero from '$lib/components/games/Binero.svelte';
  import GamePage from '$lib/components/games/GamePage.svelte';
  import { HALF } from '$lib/games/binero.js';

  export let data;
</script>

<GamePage name="Binero" date={data.puzzle.date}>
  <Binero puzzle={data.puzzle} />

  <svelte:fragment slot="rules">
    <li>Fill every cell with a 0 or a 1.</li>
    <li>Never more than two of the same next to each other, in any row or column.</li>
    <li>Each row and column has {HALF} zeros and {HALF} ones.</li>
    <li>No two rows are identical, and no two columns are identical.</li>
  </svelte:fragment>

  <svelte:fragment slot="controls">Tap a cell to switch between 0, 1 and empty.</svelte:fragment>
</GamePage>
