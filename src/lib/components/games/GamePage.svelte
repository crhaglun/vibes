<script lang="ts">
  /** Name of the game */
  export let name;
  /** Date of the puzzle, as YYYY-MM-DD */
  export let date;

  $: dateLabel = new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  });
</script>

<svelte:head>
  <title>{name} – Vibes by Hglnd</title>
</svelte:head>

<main>
  <a href="/">← Vibes</a>

  <header>
    <h1>{name}</h1>
    <p>{dateLabel}</p>
  </header>

  <div class="content">
    {#key date}
      <slot />
    {/key}

    <details>
      <summary>How to play</summary>
      <ul>
        <slot name="rules" />
      </ul>
      <p><slot name="controls" /> Check points out any broken rules.</p>
    </details>
  </div>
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

  a {
    font-size: var(--font-size-sm);
  }

  a:hover {
    color: var(--text-primary);
  }

  header {
    text-align: center;
    margin-bottom: var(--spacing-lg);
    color: var(--text-secondary);
  }

  .content {
    max-width: 520px;
    margin: 0 auto;
  }

  details {
    margin-top: var(--spacing-lg);
    font-size: var(--font-size-sm);
  }

  summary {
    font-weight: 600;
    cursor: pointer;
  }

  ul {
    margin: var(--spacing-sm) 0;
    padding-left: var(--spacing-lg);
  }

  @media (max-width: 768px) {
    main {
      padding: var(--spacing-md) var(--spacing-sm);
    }
  }
</style>
