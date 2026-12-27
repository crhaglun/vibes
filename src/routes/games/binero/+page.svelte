<script lang="ts">
  import Binero from '$lib/components/Binero.svelte';
  import { HALF } from '$lib/games/binero.js';

  export let data;

  $: dateLabel = new Date(`${data.puzzle.date}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  });
</script>

<svelte:head>
  <title>Binero – Vibes by Hglnd</title>
</svelte:head>

<main>
  <a class="back" href="/">← Vibes</a>

  <header>
    <h1>Binero</h1>
    <p>{dateLabel}</p>
  </header>

  {#key data.puzzle.date}
    <Binero puzzle={data.puzzle} />
  {/key}

  <details>
    <summary>How to play</summary>
    <ul>
      <li>Fill every cell with a 0 or a 1.</li>
      <li>Never more than two of the same next to each other, in any row or column.</li>
      <li>Each row and column has {HALF} zeros and {HALF} ones.</li>
      <li>No two rows are identical, and no two columns are identical.</li>
    </ul>
    <p>Tap a cell to switch between 0, 1 and empty. Check points out any broken rules.</p>
  </details>
</main>

<style>
  main {
    max-width: 620px;
    margin: 0 auto;
    padding: var(--spacing-lg);
    border: 3px solid var(--pastel-lavender);
    border-radius: 20px;
    background: var(--bg-primary);
  }

  .back {
    font-size: var(--font-size-sm);
  }

  .back:hover {
    color: var(--text-primary);
  }

  header {
    text-align: center;
    margin-bottom: var(--spacing-lg);
    color: var(--text-secondary);
  }

  details {
    max-width: 520px;
    margin: var(--spacing-lg) auto 0;
    font-size: var(--font-size-sm);
  }

  summary {
    font-weight: 600;
    cursor: pointer;
  }

  details ul {
    margin: var(--spacing-sm) 0;
    padding-left: var(--spacing-lg);
  }

  @media (max-width: 768px) {
    main {
      padding: var(--spacing-md) var(--spacing-sm);
    }
  }
</style>
