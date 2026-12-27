<script lang="ts">
  import GamePage from '$lib/components/games/GamePage.svelte';
  import Sumdoku from '$lib/components/games/Sumdoku.svelte';

  export let data;
</script>

<GamePage name="Sumdoku" date={data.puzzle.date}>
  <Sumdoku puzzle={data.puzzle} />

  <svelte:fragment slot="rules">
    <li>Fill every cell with a digit from 1 to 9.</li>
    <li>Each row, column and 3×3 box has every digit once.</li>
    <li>The digits in a dashed cage add up to the number in its corner.</li>
    <li>No digit appears twice in the same cage.</li>
  </svelte:fragment>

  <svelte:fragment slot="controls">
    Tap a cell and then a digit; the same digit again removes it. Turn on Notes to jot down possible digits instead, or
    drag over several cells to edit their notes together.
  </svelte:fragment>
</GamePage>
