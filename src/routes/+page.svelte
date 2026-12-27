<script lang="ts">
  import QuoteDisplay from '$lib/components/QuoteDisplay.svelte';
  import SunshineWidget from '$lib/components/SunshineWidget.svelte';
  import GamesWidget from '$lib/components/GamesWidget.svelte';
  import NewsFeed from '$lib/components/NewsFeed.svelte';
  import { feeds } from '$lib/data/feeds.js';

  export let data;
</script>

<svelte:head>
  <title>Vibes by Hglnd</title>
</svelte:head>

<div class="container">
  <main>
    <QuoteDisplay quote={data.quote} />
    <SunshineWidget />
    <GamesWidget />
    <NewsFeed items={data.news} />
  </main>

  <footer>
    <div>
      <p class="sources-title">News sources:</p>
      <ul>
        {#each feeds as feed (feed.name)}
          <li><a href={feed.homepage} target="_blank" rel="noopener noreferrer">{feed.name}</a></li>
        {/each}
      </ul>
    </div>
    <a class="repo" href="https://github.com/crhaglun/vibes" target="_blank" rel="noopener noreferrer"
      >Source code on Github</a
    >
  </footer>
</div>

<style>
  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 var(--spacing-md);
  }

  main {
    padding: var(--spacing-lg) 0;
  }

  footer {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--spacing-2xl);
    padding: var(--spacing-2xl) var(--spacing-md);
    margin-top: var(--spacing-2xl);
    border-top: 1px solid rgba(0, 0, 0, 0.1);
    color: var(--text-secondary);
    animation: slideUp 1s ease-out;
  }

  .sources-title {
    margin-bottom: var(--spacing-sm);
    font-weight: 600;
    font-size: var(--font-size-sm);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  ul {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
  }

  footer a {
    color: var(--text-secondary);
  }

  footer a:hover {
    color: var(--text-primary);
  }

  .repo {
    font-weight: 600;
  }

  @media (max-width: 768px) {
    footer {
      flex-direction: column;
      gap: var(--spacing-lg);
      padding: var(--spacing-lg) var(--spacing-md);
    }
  }
</style>
